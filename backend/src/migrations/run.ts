import { query, testConnection, closePool } from '../config/database';
import { initializeDatabase } from './init';
import dotenv from 'dotenv';

dotenv.config();

async function runMigration() {
  console.log('🔄 Running database migrations...\n');
  
  try {
    // Test connection first
    console.log('📡 Testing database connection...');
    const isConnected = await testConnection();
    
    if (!isConnected) {
      throw new Error('Cannot connect to database. Check your .env credentials.');
    }

    // Run migrations
    console.log('\n🚀 Creating tables...');
    await initializeDatabase();
    
    // Verify tables were created
    console.log('\n✓ Migration completed successfully!');
    console.log('\n📋 Verifying tables...');
    
    const result = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('\n✅ Database tables created:\n');
    result.rows.forEach((row: any) => {
      console.log(`  ✓ ${row.table_name}`);
    });
    
    console.log(`\n📊 Total tables: ${result.rows.length}`);
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await closePool();
    process.exit(0);
  }
}

runMigration();
