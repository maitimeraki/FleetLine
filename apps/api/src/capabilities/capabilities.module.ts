import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CapabilitiesService } from './capabilities.service.js';
import { CapabilitiesController } from './capabilities.controller.js';

@Module({
  imports: [AuthModule],
  providers: [CapabilitiesService],
  controllers: [CapabilitiesController],
  exports: [CapabilitiesService],
})
export class CapabilitiesModule {}
