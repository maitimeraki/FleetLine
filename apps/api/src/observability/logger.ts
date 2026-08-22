import { LoggerService } from '@nestjs/common';
import { captureException } from './sentry.js';

function redactSensitiveData(message: string): string {
  return message
    .replace(/bearer\s+[\w.-]+/gi, 'bearer [REDACTED]')
    .replace(/api[_-]?key[=:]\s*[\w.-]+/gi, 'api_key=[REDACTED]')
    .replace(/"password"\s*:\s*"[^"]+"/gi, '"password":"[REDACTED]"');
}

export class RedactingLogger implements LoggerService {
  log(message: string, context?: string) {
    console.log(`[${context || 'LOG'}] ${redactSensitiveData(message)}`);
  }

  error(message: string, trace?: string, context?: string) {
    console.error(`[${context || 'ERROR'}] ${redactSensitiveData(message)}`);
    if (trace) {
      console.error(trace);
      captureException(new Error(message), { trace, context });
    }
  }

  warn(message: string, context?: string) {
    console.warn(`[${context || 'WARN'}] ${redactSensitiveData(message)}`);
  }

  debug(message: string, context?: string) {
    if (process.env.DEBUG) {
      console.debug(`[${context || 'DEBUG'}] ${redactSensitiveData(message)}`);
    }
  }

  verbose(message: string, context?: string) {
    if (process.env.DEBUG) {
      console.log(`[${context || 'VERBOSE'}] ${redactSensitiveData(message)}`);
    }
  }
}
