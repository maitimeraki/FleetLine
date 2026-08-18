import { RelayClient } from '@relay/sdk';
import chalk from 'chalk';
import { loadToken } from './login.js';

interface RunOptions {
  workspace?: string;
  input?: string;
  timeout?: number;
  environment?: string;
}

export async function run(
  capabilityId: string,
  options: RunOptions
): Promise<void> {
  const tokenData = loadToken();
  
  if (!tokenData) {
    console.error(chalk.red('❌ Not authenticated. Run `relay login` first.'));
    process.exit(1);
  }

  if (!options.workspace) {
    console.error(chalk.red('❌ Missing required option: --workspace'));
    process.exit(1);
  }

  try {
    const client = new RelayClient(tokenData.baseUrl, tokenData.token);
    
    let inputData: Record<string, unknown> = {};
    
    if (options.input) {
      try {
        inputData = JSON.parse(options.input);
      } catch {
        console.error(chalk.red('❌ Invalid JSON for --input'));
        process.exit(1);
      }
    }

    console.log(chalk.blue('⏳ Invoking capability...'));
    
    const startTime = Date.now();
    const response = await client.runCapability(
      capabilityId,
      options.workspace,
      inputData
    );

    if (!response.success) {
      console.error(chalk.red('❌ Invocation failed:'), response.error);
      process.exit(1);
    }

    const runId = response.data?.runId;
    const correlationId = response.correlation_id;
    
    if (!runId) {
      console.error(chalk.red('❌ No run ID returned'));
      process.exit(1);
    }

    console.log(chalk.green('✅ Capability invoked'));
    console.log(chalk.gray(`   Correlation ID: ${chalk.white(correlationId)}`));
    console.log(chalk.gray(`   Run ID: ${chalk.white(runId)}`));

    // Poll for completion
    console.log(chalk.blue('⏳ Waiting for execution...'));
    
    const maxAttempts = options.timeout ? Math.ceil(options.timeout / 1000) : 60;
    let attempts = 0;
    let completed = false;
    let finalRun;

    while (attempts < maxAttempts && !completed) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;

      try {
        finalRun = await client.getRun(options.workspace, runId);
        
        if (finalRun.status !== 'pending' && finalRun.status !== 'approved' && finalRun.status !== 'running') {
          completed = true;
        }
      } catch (error) {
        // Run might not be available yet, continue polling
      }
    }

    if (!completed || !finalRun) {
      console.error(chalk.yellow('⚠️  Execution timeout. Run may still be processing.'));
      process.exit(1);
    }

    const latency = Date.now() - startTime;

    if (finalRun.status === 'succeeded') {
      console.log(chalk.green('✅ Execution completed successfully'));
      console.log(chalk.gray(`   Status: ${chalk.green(finalRun.status)}`));
      console.log(chalk.gray(`   Latency: ${chalk.white(latency + 'ms')}`));
      if (finalRun.output) {
        console.log(chalk.gray(`   Result: ${chalk.white(JSON.stringify(finalRun.output, null, 2))}`));
      }
    } else if (finalRun.status === 'failed') {
      console.error(chalk.red('❌ Execution failed'));
      console.log(chalk.gray(`   Status: ${chalk.red(finalRun.status)}`));
      console.log(chalk.gray(`   Latency: ${chalk.white(latency + 'ms')}`));
      if (finalRun.output) {
        console.log(chalk.gray(`   Error: ${chalk.white(JSON.stringify(finalRun.output, null, 2))}`));
      }
      process.exit(1);
    } else if (finalRun.status === 'rejected') {
      console.error(chalk.red('❌ Execution rejected'));
      console.log(chalk.gray(`   Status: ${chalk.red(finalRun.status)}`));
      process.exit(1);
    } else {
      console.error(chalk.red('❌ Unexpected status:'), finalRun.status);
      process.exit(1);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(chalk.red('❌ Run failed:'), message);
    process.exit(1);
  }
}
