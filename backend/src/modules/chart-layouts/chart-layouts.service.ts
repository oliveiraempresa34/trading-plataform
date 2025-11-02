import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ChartLayoutsService {
  constructor(private db: DatabaseService) {}

  async create(userId: string, data: any) {
    const keys = ['userId', ...Object.keys(data)];
    const values = [userId, ...Object.values(data).map(v =>
      typeof v === 'object' && v !== null ? JSON.stringify(v) : v
    )];
    const columns = keys.map(k => `"${k}"`).join(', ');
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

    const result = await this.db.query(
      `INSERT INTO "chart_layouts" (${columns})
       VALUES (${placeholders})
       RETURNING *`,
      values
    );
    return result.rows[0];
  }

  async findByUser(userId: string) {
    const result = await this.db.query(
      `SELECT * FROM "chart_layouts"
       WHERE "userId" = $1
       ORDER BY "updatedAt" DESC`,
      [userId]
    );
    return result.rows;
  }

  async findById(id: string) {
    return this.db.findOne('chart_layouts', { id });
  }

  async update(id: string, data: any) {
    const keys = Object.keys(data);
    const values = Object.values(data).map(v =>
      typeof v === 'object' && v !== null ? JSON.stringify(v) : v
    );
    const setClause = keys.map((key, i) => `"${key}" = $${i + 2}`).join(', ');

    const result = await this.db.query(
      `UPDATE "chart_layouts"
       SET ${setClause}
       WHERE id = $1
       RETURNING *`,
      [id, ...values]
    );
    return result.rows[0];
  }

  async delete(id: string) {
    return this.db.delete('chart_layouts', { id });
  }

  async setDefault(userId: string, id: string) {
    const client = await this.db.getClient();
    try {
      await client.query('BEGIN');

      // Remove default from all user's layouts
      await client.query(
        `UPDATE "chart_layouts"
         SET "isDefault" = false
         WHERE "userId" = $1`,
        [userId]
      );

      // Set this one as default
      const result = await client.query(
        `UPDATE "chart_layouts"
         SET "isDefault" = true
         WHERE id = $1
         RETURNING *`,
        [id]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
