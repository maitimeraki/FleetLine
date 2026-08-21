import { Injectable } from '@nestjs/common';
import { getDatabase } from '../db/index.js';
import { capabilities } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { CreateCapabilityDto, UpdateCapabilityDto } from './capabilities.dto.js';

@Injectable()
export class CapabilitiesService {
  async findAll(workspaceId: string, limit: number = 20, offset: number = 0) {
    const db = getDatabase();
    const rows = await db
      .select()
      .from(capabilities)
      .where(eq(capabilities.workspaceId, workspaceId as any))
      .limit(limit)
      .offset(offset);
    return rows;
  }

  async findOne(id: string, workspaceId: string) {
    const db = getDatabase();
    const row = await db
      .select()
      .from(capabilities)
      .where(and(eq(capabilities.id, id as any), eq(capabilities.workspaceId, workspaceId as any)))
      .limit(1);
    return row[0] || null;
  }

  async create(dto: CreateCapabilityDto, workspaceId: string, userId: string) {
    const db = getDatabase();
    const row = await db
      .insert(capabilities)
      .values({
        workspaceId: workspaceId as any,
        name: dto.name,
        description: dto.description,
        adapterType: dto.adapterType as any,
        adapterConfig: dto.adapterConfig as any,
        inputSchema: dto.inputSchema as any,
        outputSchema: dto.outputSchema as any,
        requiresApproval: dto.requiresApproval ?? 'false',
        createdBy: userId as any,
      })
      .returning();
    return row[0];
  }

  async update(id: string, dto: UpdateCapabilityDto, workspaceId: string) {
    const db = getDatabase();
    const updateData: Record<string, any> = { updatedAt: new Date() };
    
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.adapterType !== undefined) updateData.adapterType = dto.adapterType;
    if (dto.adapterConfig !== undefined) updateData.adapterConfig = dto.adapterConfig;
    if (dto.inputSchema !== undefined) updateData.inputSchema = dto.inputSchema;
    if (dto.outputSchema !== undefined) updateData.outputSchema = dto.outputSchema;
    if (dto.requiresApproval !== undefined) updateData.requiresApproval = dto.requiresApproval;
    
    const row = await db
      .update(capabilities)
      .set(updateData)
      .where(and(eq(capabilities.id, id as any), eq(capabilities.workspaceId, workspaceId as any)))
      .returning();
    return row[0] || null;
  }

  async delete(id: string, workspaceId: string) {
    const db = getDatabase();
    await db
      .delete(capabilities)
      .where(and(eq(capabilities.id, id as any), eq(capabilities.workspaceId, workspaceId as any)));
  }
}
