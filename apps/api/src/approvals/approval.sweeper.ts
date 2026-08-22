import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ApprovalService } from './approval.service.js';

@Injectable()
export class ApprovalSweeper {
  private readonly logger = new Logger(ApprovalSweeper.name);

  constructor(private approvalService: ApprovalService) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async expireStaleApprovals(): Promise<void> {
    this.logger.log('Starting approval expiration sweep...');

    try {
      const expiredCount = await this.approvalService.expireStaleApprovals(
        86400000, // 24 hours in milliseconds
      );

      this.logger.log(`Expired ${expiredCount} stale approvals`);
    } catch (error) {
      this.logger.error(`Failed to expire stale approvals: ${error instanceof Error ? error.message : String(error)}`);
      // Sweep is idempotent and can safely fail; next run will retry
    }
  }
}
