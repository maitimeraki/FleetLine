import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool, { schema });

  console.log('🌱 Seeding database...');

  try {
    // Create a default workspace
    const workspace = await db
      .insert(schema.workspaces)
      .values({
        name: 'Default Workspace',
      })
      .returning();

    console.log(`✅ Created workspace: ${workspace[0].id}`);

    // Create admin user (fixed UUID for local dev, replace with Supabase auth user ID in prod)
    const adminUserId = '00000000-0000-0000-0000-000000000001';
    await db
      .insert(schema.users)
      .values({
        id: adminUserId as any,
        email: 'admin@example.com',
      })
      .onConflictDoNothing();

    console.log(`✅ Created admin user: ${adminUserId}`);

    // Create membership (admin role)
    await db
      .insert(schema.memberships)
      .values({
        userId: adminUserId as any,
        workspaceId: workspace[0].id,
        role: 'admin',
      })
      .onConflictDoNothing();

    console.log(`✅ Created admin membership`);

    console.log('✨ Seed complete!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

seed();
