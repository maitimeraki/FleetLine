import { Injectable } from '@nestjs/common';

interface BlacklistedToken {
  token: string;
  expiresAt: Date;
  revokedAt: Date;
}

@Injectable()
export class TokenBlacklistService {
  private blacklist = new Map<string, BlacklistedToken>();

  async revokeToken(token: string, expiresAt: number): Promise<void> {
    // Store token in memory with expiration
    const expirationDate = new Date(expiresAt);
    const revokedDate = new Date();

    this.blacklist.set(token, {
      token,
      expiresAt: expirationDate,
      revokedAt: revokedDate,
    });

    // Schedule cleanup when token expires naturally
    const timeUntilExpiry = expiresAt - Date.now();
    if (timeUntilExpiry > 0) {
      setTimeout(() => {
        this.blacklist.delete(token);
      }, timeUntilExpiry);
    }
  }

  async isBlacklisted(token: string): Promise<boolean> {
    if (this.blacklist.has(token)) {
      const entry = this.blacklist.get(token)!;
      // Check if token has expired naturally
      if (new Date() > entry.expiresAt) {
        this.blacklist.delete(token);
        return false;
      }
      return true;
    }
    return false;
  }

  async clearExpired(): Promise<void> {
    const now = new Date();
    for (const [token, entry] of this.blacklist.entries()) {
      if (now > entry.expiresAt) {
        this.blacklist.delete(token);
      }
    }
  }
}
