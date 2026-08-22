import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from '../auth/auth.module.js';
import { ApprovalService } from './approval.service.js';
import { ApprovalController } from './approval.controller.js';
import { ApprovalSweeper } from './approval.sweeper.js';

@Module({
  imports: [ScheduleModule.forRoot(), AuthModule],
  providers: [ApprovalService, ApprovalSweeper],
  controllers: [ApprovalController],
  exports: [ApprovalService],
})
export class ApprovalModule {}
