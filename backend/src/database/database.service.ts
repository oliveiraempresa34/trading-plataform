import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  constructor(private configService: ConfigService) {
    // Try process.env first since ConfigModule might have ignoreEnvFile set
    const databaseUrl = process.env.DATABASE_URL || this.configService.get<string>('DATABASE_URL');

    if (!databaseUrl) {
      console.error('DATABASE_URL not found in process.env or ConfigService');
      console.error('process.env.DATABASE_URL:', process.env.DATABASE_URL);
      console.error('configService.get:', this.configService.get<string>('DATABASE_URL'));
      throw new Error('DATABASE_URL is not defined in environment variables');
    }

    console.log('✅ Using DATABASE_URL:', databaseUrl ? 'Found' : 'Missing');

    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  async onModuleInit() {
    try {
      const client = await this.pool.connect();
      console.log('✅ Database connected successfully');
      client.release();
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
    console.log('Database connection pool closed');
  }

  async query(text: string, params?: any[]) {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Query error:', { text, error: error.message });
      throw error;
    }
  }

  async getClient(): Promise<PoolClient> {
    return await this.pool.connect();
  }

  // Helper methods for common operations
  async findOne(table: string, where: Record<string, any>) {
    const keys = Object.keys(where);
    const values = Object.values(where);
    const conditions = keys.map((key, i) => `"${key}" = $${i + 1}`).join(' AND ');

    const query = `SELECT * FROM "${table}" WHERE ${conditions} LIMIT 1`;
    const result = await this.query(query, values);
    return result.rows[0] || null;
  }

  async findMany(table: string, where?: Record<string, any>, orderBy?: string, limit?: number) {
    let query = `SELECT * FROM "${table}"`;
    const values: any[] = [];

    if (where) {
      const keys = Object.keys(where);
      const conditions = keys.map((key, i) => `"${key}" = $${i + 1}`).join(' AND ');
      query += ` WHERE ${conditions}`;
      values.push(...Object.values(where));
    }

    if (orderBy) {
      query += ` ORDER BY ${orderBy}`;
    }

    if (limit) {
      query += ` LIMIT ${limit}`;
    }

    const result = await this.query(query, values);
    return result.rows;
  }

  async create(table: string, data: Record<string, any>) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const columns = keys.map(k => `"${k}"`).join(', ');
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

    const query = `INSERT INTO "${table}" (${columns}) VALUES (${placeholders}) RETURNING *`;
    const result = await this.query(query, values);
    return result.rows[0];
  }

  async update(table: string, where: Record<string, any>, data: Record<string, any>) {
    const dataKeys = Object.keys(data);
    const dataValues = Object.values(data);
    const whereKeys = Object.keys(where);
    const whereValues = Object.values(where);

    const setClause = dataKeys.map((key, i) => `"${key}" = $${i + 1}`).join(', ');
    const whereClause = whereKeys.map((key, i) => `"${key}" = $${dataKeys.length + i + 1}`).join(' AND ');

    const query = `UPDATE "${table}" SET ${setClause} WHERE ${whereClause} RETURNING *`;
    const result = await this.query(query, [...dataValues, ...whereValues]);
    return result.rows[0];
  }

  async delete(table: string, where: Record<string, any>) {
    const keys = Object.keys(where);
    const values = Object.values(where);
    const conditions = keys.map((key, i) => `"${key}" = $${i + 1}`).join(' AND ');

    const query = `DELETE FROM "${table}" WHERE ${conditions} RETURNING *`;
    const result = await this.query(query, values);
    return result.rows[0];
  }
}
