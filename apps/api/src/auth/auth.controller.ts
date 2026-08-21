import { Controller, Post, Get, Body, UseGuards, Request, BadRequestException, Logger } from '@nestjs/common';
import { Throttle } from "@nestjs/throttler";
import { AuthGuard } from './auth.guard.js';
import { TokenBlacklistService } from './services/token-blacklist.service.js';
import { AuditService } from './services/audit.service.js';
import { getDatabase } from '../db/index.js';
import { users, memberships, workspaces } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

interface JwtPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
  aud?: string;
  iss?: string;
}

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private tokenBlacklistService: TokenBlacklistService,
    private auditService: AuditService
  ) {}

  @Post('callback')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async handleOAuthCallback(
    @Body() body: { user: { id: string; email: string }; session: { access_token: string; expires_at: number } }
  ) {
    try {
      const { user: oauthUser, session } = body;

      if (!oauthUser?.id || !oauthUser?.email) {
        throw new BadRequestException('Invalid OAuth response');
      }

      const db = getDatabase();

      // Check if user exists
      let userRecord = await db
        .select()
        .from(users)
        .where(eq(users.id, oauthUser.id))
        .limit(1);

      let workspaceId: string;

      if (!userRecord.length) {
        // Create new user
        await db.insert(users).values({
          id: oauthUser.id,
          email: oauthUser.email,
        });

        // Create default workspace
        workspaceId = uuidv4();
        await db.insert(workspaces).values({
          id: workspaceId,
          name: `${oauthUser.email}'s Workspace`,
        });

        // Add user as admin to workspace
        await db.insert(memberships).values({
          userId: oauthUser.id,
          workspaceId: workspaceId,
          role: 'admin',
        });

        // Log new user signup
        await this.auditService.logAuthEvent(workspaceId, oauthUser.id, 'login', {
          isNewUser: true,
          provider: 'oauth',
        });
      } else {
        // Log existing user login
        const membership = await db
          .select()
          .from(memberships)
          .where(eq(memberships.userId, oauthUser.id))
          .limit(1);

        if (membership.length) {
          workspaceId = membership[0].workspaceId;
          await this.auditService.logAuthEvent(workspaceId, oauthUser.id, 'login', {
            provider: 'oauth',
          });
        } else {
          // Fallback: create default workspace if membership missing
          workspaceId = uuidv4();
          await db.insert(workspaces).values({
            id: workspaceId,
            name: `${oauthUser.email}'s Workspace`,
          });
          await db.insert(memberships).values({
            userId: oauthUser.id,
            workspaceId: workspaceId,
            role: 'admin',
          });
        }
      }

      // Return session token with workspace info
      return {
        success: true,
        accessToken: session.access_token,
        expiresIn: session.expires_at,
        user: {
          id: oauthUser.id,
          email: oauthUser.email,
          workspaceId,
        },
      };
    } catch (error) {
      this.logger.error('OAuth callback error', error);
      throw new BadRequestException('Failed to process OAuth callback');
    }
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async logout(@Request() req: any) {
    try {
      const user = req.user as JwtPayload;
      const token = req.headers.authorization?.split(' ')[1];

      // Revoke token
      if (token && user.exp) {
        await this.tokenBlacklistService.revokeToken(token, user.exp * 1000);
      }

      // Log logout
      const db = getDatabase();
      const membership = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, user.sub))
        .limit(1);

      if (membership.length) {
        await this.auditService.logAuthEvent(membership[0].workspaceId, user.sub, 'logout');
      }

      return {
        success: true,
        message: 'Logged out successfully',
      };
    } catch (error) {
      this.logger.error('Logout error', error);
      throw new BadRequestException('Failed to logout');
    }
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getCurrentUser(@Request() req: any) {
    try {
      const user = req.user as JwtPayload;
      const db = getDatabase();

      const userRecord = await db
        .select()
        .from(users)
        .where(eq(users.id, user.sub))
        .limit(1);

      if (!userRecord.length) {
        throw new BadRequestException('User not found');
      }

      const membership = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, user.sub))
        .limit(1);

      return {
        success: true,
        user: {
          id: userRecord[0].id,
          email: userRecord[0].email,
          workspaceId: membership[0]?.workspaceId,
          role: membership[0]?.role,
        },
      };
    } catch (error) {
      this.logger.error('Get current user error', error);
      throw new BadRequestException('Failed to fetch user');
    }
  }

  @Post('refresh')
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  async refreshToken(@Request() req: any) {
    try {
      const user = req.user as JwtPayload;
      const db = getDatabase();

      const membership = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, user.sub))
        .limit(1);

      if (membership.length) {
        await this.auditService.logAuthEvent(membership[0].workspaceId, user.sub, 'token_refresh');
      }

      return {
        success: true,
        message: 'Token is valid',
        expiresIn: user.exp * 1000,
      };
    } catch (error) {
      this.logger.error('Token refresh error', error);
      throw new BadRequestException('Failed to refresh token');
    }
  }
}
