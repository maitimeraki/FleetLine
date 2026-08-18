import { Controller, Get, Post, Put, Delete, UseGuards, Param, Body, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBearerAuth, ApiTags, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CapabilitiesService } from './capabilities.service.js';
import { User, Roles } from '../auth/auth.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { WorkspaceGuard } from '../auth/workspace.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { JwtPayload } from '../types/auth.js';
import { CreateCapabilityDto, UpdateCapabilityDto } from './capabilities.dto.js';

@Controller('/v1/workspaces/:workspaceId/capabilities')
@UseGuards(AuthGuard, WorkspaceGuard)
@ApiBearerAuth('bearer')
@ApiTags('Capabilities')
export class CapabilitiesController {
  constructor(private capabilitiesService: CapabilitiesService) {}

  @Get()
  @ApiOperation({ summary: 'List all capabilities in a workspace' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (0-indexed)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiResponse({ status: 200, description: 'List of capabilities' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async list(@Param('workspaceId') workspaceId: string, @Query('page') page: string = '0', @Query('limit') limit: string = '20') {
    const offset = Math.max(0, parseInt(page || '0', 10)) * parseInt(limit || '20', 10);
    const rows = await this.capabilitiesService.findAll(workspaceId, parseInt(limit, 10), offset);
    return { success: true, data: rows };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a capability by ID' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace ID' })
  @ApiParam({ name: 'id', description: 'Capability ID' })
  @ApiResponse({ status: 200, description: 'Capability details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Capability not found' })
  async findOne(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    const capability = await this.capabilitiesService.findOne(id, workspaceId);
    return { success: true, data: capability };
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Create a new capability (admin only)' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace ID' })
  @ApiResponse({ status: 201, description: 'Capability created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin role required' })
  async create(@Param('workspaceId') workspaceId: string, @Body() dto: CreateCapabilityDto, @User() user: JwtPayload) {
    const capability = await this.capabilitiesService.create(dto, workspaceId, user.sub);
    return { success: true, data: capability };
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Update a capability (admin only)' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace ID' })
  @ApiParam({ name: 'id', description: 'Capability ID' })
  @ApiResponse({ status: 200, description: 'Capability updated' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin role required' })
  @ApiResponse({ status: 404, description: 'Capability not found' })
  async update(@Param('workspaceId') workspaceId: string, @Param('id') id: string, @Body() dto: UpdateCapabilityDto) {
    const capability = await this.capabilitiesService.update(id, dto, workspaceId);
    return { success: true, data: capability };
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Delete a capability (admin only)' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace ID' })
  @ApiParam({ name: 'id', description: 'Capability ID' })
  @ApiResponse({ status: 200, description: 'Capability deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin role required' })
  @ApiResponse({ status: 404, description: 'Capability not found' })
  async delete(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    await this.capabilitiesService.delete(id, workspaceId);
    return { success: true, data: null };
  }
}
