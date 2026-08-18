import { Controller, Get, Post, Put, Delete, UseGuards, Param, Body, Query } from '@nestjs/common';
import { CapabilitiesService } from './capabilities.service.js';
import { User, Roles } from '../auth/auth.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { WorkspaceGuard } from '../auth/workspace.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { JwtPayload } from '../types/auth.js';
import { CreateCapabilityDto, UpdateCapabilityDto } from './capabilities.dto.js';

@Controller('/v1/workspaces/:workspaceId/capabilities')
@UseGuards(AuthGuard, WorkspaceGuard)
export class CapabilitiesController {
  constructor(private capabilitiesService: CapabilitiesService) {}

  @Get()
  async list(@Param('workspaceId') workspaceId: string, @Query('page') page: string = '0', @Query('limit') limit: string = '20') {
    const offset = Math.max(0, parseInt(page || '0', 10)) * parseInt(limit || '20', 10);
    const rows = await this.capabilitiesService.findAll(workspaceId, parseInt(limit, 10), offset);
    return { success: true, data: rows };
  }

  @Get(':id')
  async findOne(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    const capability = await this.capabilitiesService.findOne(id, workspaceId);
    return { success: true, data: capability };
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  async create(@Param('workspaceId') workspaceId: string, @Body() dto: CreateCapabilityDto, @User() user: JwtPayload) {
    const capability = await this.capabilitiesService.create(dto, workspaceId, user.sub);
    return { success: true, data: capability };
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(@Param('workspaceId') workspaceId: string, @Param('id') id: string, @Body() dto: UpdateCapabilityDto) {
    const capability = await this.capabilitiesService.update(id, dto, workspaceId);
    return { success: true, data: capability };
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async delete(@Param('workspaceId') workspaceId: string, @Param('id') id: string) {
    await this.capabilitiesService.delete(id, workspaceId);
    return { success: true, data: null };
  }
}
