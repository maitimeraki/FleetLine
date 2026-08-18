import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { RelayClient } from '@relay/sdk';
import chalk from 'chalk';

interface TokenFile {
  token: string;
  email: string;
  baseUrl: string;
}

const getTokenFilePath = (): string => {
  const relayDir = join(homedir(), '.relay');
  return join(relayDir, 'token');
};

const ensureRelayDir = (): void => {
  const relayDir = join(homedir(), '.relay');
  try {
    mkdirSync(relayDir, { recursive: true });
  } catch (err) {
    // Directory already exists
  }
};

export const loadToken = (): TokenFile | null => {
  try {
    const tokenPath = getTokenFilePath();
    const content = readFileSync(tokenPath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
};

export const saveToken = (token: string, email: string, baseUrl: string): void => {
  ensureRelayDir();
  const tokenPath = getTokenFilePath();
  const data: TokenFile = { token, email, baseUrl };
  writeFileSync(tokenPath, JSON.stringify(data, null, 2), 'utf-8');
};

export const clearToken = (): void => {
  try {
    const tokenPath = getTokenFilePath();
    const fs = require('fs');
    fs.unlinkSync(tokenPath);
  } catch {
    // Token file doesn't exist
  }
};

export async function login(email: string, password: string, baseUrl: string): Promise<void> {
  try {
    const client = new RelayClient(baseUrl);
    
    console.log(chalk.blue('🔐 Authenticating...'));
    
    const result = await client.login(email, password);
    
    saveToken(result.token, result.email, baseUrl);
    
    console.log(chalk.green('✅ Logged in successfully'));
    console.log(chalk.gray(`   Email: ${chalk.white(result.email)}`));
    console.log(chalk.gray(`   Token saved to: ~/.relay/token`));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(chalk.red('❌ Login failed:'), message);
    process.exit(1);
  }
}

export async function logout(): Promise<void> {
  try {
    clearToken();
    console.log(chalk.green('✅ Logged out successfully'));
    console.log(chalk.gray('   Token removed from ~/.relay/token'));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(chalk.red('❌ Logout failed:'), message);
    process.exit(1);
  }
}
