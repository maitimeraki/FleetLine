import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../types/auth.js';
import { getDatabase } from '../db/index.js';
import { eq } from 'drizzle-orm';
import { users } from '../db/schema.js';
import { TokenBlacklistService } from './services/token-blacklist.service.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private tokenBlacklistService: TokenBlacklistService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.SUPABASE_JWT_SECRET,
      audience: process.env.SUPABASE_PROJECT_ID,
      issuer: `https://${process.env.SUPABASE_PROJECT_ID}.supabase.co/auth/v1`,
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    // Get token from request context (if available)
    const request = (this.constructor as any).request;
    const token = request?.headers?.authorization?.split(' ')[1];

    // Check if token is blacklisted (revoked)
    if (token && (await this.tokenBlacklistService.isBlacklisted(token))) {
      throw new UnauthorizedException('Token has been revoked');
    }

    // Validate required JWT claims
    if (!payload.sub || !payload.email) {
      throw new UnauthorizedException('Invalid token claims');
    }

    // Verify user still exists in database (not deleted)
    const db = getDatabase();
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, payload.sub))
      .limit(1);

    if (!user.length) {
      throw new UnauthorizedException('User not found or deleted');
    }

    // Verify token expiration (extra layer)
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      throw new UnauthorizedException('Token expired');
    }

    return {
      sub: payload.sub,
      email: payload.email,
      iat: payload.iat,
      exp: payload.exp,
      aud: payload.aud,
      iss: payload.iss,
    };
  }
}
