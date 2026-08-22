import { Controller, Post, Body, UseGuards, HttpCode, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiExcludeEndpoint } from '@nestjs/swagger';
import { InvocationService } from './invocation.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { WorkspaceGuard } from '../auth/workspace.guard.js';
import { User } from '../auth/auth.decorator.js';
import { JwtPayload } from '../types/auth.js';
import { RunInvocationDto, RunInvocationDtoSchema, RunResponseDto } from './invocation.dto.js';

@Controller('v1/capabilities')
@UseGuards(AuthGuard, WorkspaceGuard)
@ApiBearerAuth('bearer')
@ApiTags('Invocations')
export class InvocationController {
  constructor(private invocationService: InvocationService) {}

  @Post(':id/run')
  @HttpCode(202)
  @ApiExcludeEndpoint()
  async invoke(
    @Param('id') capabilityId: string,
    @Body() body: RunInvocationDto,
    @User() user: JwtPayload,
  ): Promise<RunResponseDto> {
    // Validate DTO
    const dto = RunInvocationDtoSchema.parse(body);
    const workspaceId = body.workspace_id || '';

    // Call service
    const result = await this.invocationService.runCapability(capabilityId, workspaceId, user.sub, dto);

    return {
      success: true,
      data: {
        correlationId: result.correlationId,
        runId: result.runId,
        pollUrl: result.pollUrl,
      },
      correlation_id: result.correlationId,
    };
  }
}
