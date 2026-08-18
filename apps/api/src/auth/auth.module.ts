import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy.js';
import { AuthGuard } from './auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { WorkspaceGuard } from './workspace.guard.js';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.SUPABASE_JWT_SECRET,
      signOptions: { expiresIn: '24h' },
    }),
  ],
  providers: [JwtStrategy, AuthGuard, RolesGuard, WorkspaceGuard],
  exports: [JwtStrategy, AuthGuard, RolesGuard, WorkspaceGuard],
})
export class AuthModule {}
