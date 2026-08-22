import { Controller, Get, Patch, UseGuards, Param, Body, Query, HttpCode, BadRequestException } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBearerAuth, ApiTags, ApiParam, ApiQuery, ApiExcludeEndpoint } from '@nestjs/swagger';
import { ApprovalService } from './approval.service.js';
import { User, Roles } from '../auth/auth.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { WorkspaceGuard } from '../auth/workspace.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { JwtPayload } from '../types/auth.js';
import { UpdateApprovalStatusDtoSchema } from './approval.dto.js';
import { v4 as uuidv4 } from 'uuid';

@Controller('/v1/workspaces')
@UseGuards(AuthGuard, WorkspaceGuard)
@ApiBearerAuth('bearer')
@ApiTags('Approvals')
export class ApprovalController {
  constructor(private approvalService: ApprovalService) {}

  @Get(':workspaceId/approvals')
  @ApiOperation({ summary: 'List pending approvals in a workspace (members only)' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (0-indexed)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (1-100)' })
  @ApiQuery({ name: 'status', required: false, type: String, description: 'Filter by status' })
  @ApiResponse({ status: 200, description: 'List of approvals' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async listApprovals(
    @Param('workspaceId') workspaceId: string,
    @Query('page') page: string = '0',
    @Query('limit') limit: string = '20',
    @Query('status') status?: string,
  ) {
    const correlationId = uuidv4();
    const pageNum = Math.max(0, parseInt(page || '0', 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit || '20', 10)));
    const offset = pageNum * limitNum;

    const filter = status ? { status: status as any } : undefined;

    const { approvals, total } = await this.approvalService.listPendingApprovals(
      workspaceId,
      filter,
      limitNum,
      offset,
    );

    return {
      success: true,
      data: approvals.map((a) => ({
        id: a.id,
        workspaceId: a.workspaceId,
        runId: a.runId,
        status: a.status,
        requestedBy: a.requestedBy,
        decidedBy: a.decidedBy,
        decisionReason: a.decisionReason,
        expiresAt: a.expiresAt?.toISOString() || null,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      })),
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
      },
      correlationId,
    };
  }

  @Patch(':workspaceId/approvals/:approvalId')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(200)
  @ApiExcludeEndpoint()
  async updateApprovalStatus(
    @Param('workspaceId') workspaceId: string,
    @Param('approvalId') approvalId: string,
    @Body() body: any,
    @User() user: JwtPayload,
  ) {
    const correlationId = uuidv4();

    // Validate DTO
    const result = UpdateApprovalStatusDtoSchema.safeParse(body);
    if (!result.success) {
      throw new BadRequestException(`Invalid request: ${result.error.message}`);
    }

    const dto = result.data;

    const updated = await this.approvalService.updateApprovalStatus(
      approvalId,
      workspaceId,
      dto,
      user.sub,
    );

    return {
      success: true,
      data: {
        id: updated.id,
        workspaceId: updated.workspaceId,
        runId: updated.runId,
        status: updated.status,
        requestedBy: updated.requestedBy,
        decidedBy: updated.decidedBy,
        decisionReason: updated.decisionReason,
        expiresAt: updated.expiresAt?.toISOString() || null,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
      correlationId,
    };
  }
}
