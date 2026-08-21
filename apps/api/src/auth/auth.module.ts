import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy.js';
import { AuthGuard } from './auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { WorkspaceGuard } from './workspace.guard.js';
import { AuthController } from './auth.controller.js';
import { TokenBlacklistService } from './services/token-blacklist.service.js';
import { AuditService } from './services/audit.service.js';

@Module({
  imports: [
    ConfigModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.SUPABASE_JWT_SECRET,
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    JwtStrategy,
    AuthGuard,
    RolesGuard,
    WorkspaceGuard,
    TokenBlacklistService,
    AuditService,
  ],
  exports: [
    JwtStrategy,
    AuthGuard,
    RolesGuard,
    WorkspaceGuard,
    TokenBlacklistService,
    AuditService,
  ],
})
export class AuthModule {}

