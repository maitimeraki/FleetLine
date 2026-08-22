import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

const SENSITIVE_FIELDS = ['password', 'token', 'apiKey', 'secret', 'credential', 'apiSecret', 'privateKey'];
const SENSITIVE_PATTERNS = [
  /bearer\s+[\w.-]+/gi,
  /api[_-]?key[=:]\s*[\w.-]+/gi,
  /authorization[=:]\s*[\w.-]+/gi,
];

function redactValue(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;

  const copy = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const key in copy) {
    if (SENSITIVE_FIELDS.some(field => key.toLowerCase().includes(field))) {
      copy[key] = '[REDACTED]';
    } else if (typeof copy[key] === 'object') {
      copy[key] = redactValue(copy[key]);
    } else if (typeof copy[key] === 'string') {
      for (const pattern of SENSITIVE_PATTERNS) {
        copy[key] = copy[key].replace(pattern, '[REDACTED]');
      }
    }
  }
  return copy;
}

@Injectable()
export class RedactionMiddleware implements NestMiddleware {
  use(_req: Request, res: Response, next: NextFunction) {
    const originalJson = res.json;

    res.json = function (body: any) {
      const redacted = redactValue(body);
      return originalJson.call(this, redacted);
    };

    next();
  }
}

