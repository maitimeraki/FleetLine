import { RelayClient } from '@relay/sdk';
import chalk from 'chalk';
import { loadToken } from './login.js';
import { table } from 'table';

interface RunsOptions {
  workspace?: string;
  limit?: number;
  status?: string;
}

export async function runs(options: RunsOptions): Promise<void> {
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
    const limit = options.limit || 20;

    console.log(chalk.blue('⏳ Fetching run history...'));

    const runList = await client.listRuns(options.workspace, 0, limit);

    if (runList.length === 0) {
      console.log(chalk.yellow('ℹ️  No runs found'));
      return;
    }

    const rows = [
      [
        chalk.bold('Capability ID'),
        chalk.bold('Status'),
        chalk.bold('Latency (ms)'),
        chalk.bold('Created At'),
      ],
    ];

    for (const run of runList) {
      const statusColor =
        run.status === 'succeeded'
          ? chalk.green
          : run.status === 'failed'
            ? chalk.red
            : run.status === 'rejected'
              ? chalk.red
              : chalk.yellow;

      rows.push([
        run.capability_id.substring(0, 8),
        statusColor(run.status),
        run.latency_ms !== null ? String(run.latency_ms) : '-',
        new Date(run.created_at).toLocaleString(),
      ]);
    }

    const output = table(rows);

    console.log(output);
    console.log(chalk.gray(`\n   Total: ${runList.length} runs (limited to ${limit})`));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(chalk.red('❌ Failed to fetch runs:'), message);
    process.exit(1);
  }
}
