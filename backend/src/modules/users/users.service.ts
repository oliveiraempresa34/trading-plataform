import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}

  async create(data: {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  }) {
    const client = await this.db.getClient();
    try {
      await client.query('BEGIN');

      // Create user
      const userResult = await client.query(
        `INSERT INTO "users" ("id", "email", "username", "password", "firstName", "lastName", "role", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING *`,
        [
          data.email,
          data.username,
          data.password,
          data.firstName || null,
          data.lastName || null,
          data.role || 'USER',
        ]
      );
      const user = userResult.rows[0];

      // Create user settings
      const settingsResult = await client.query(
        `INSERT INTO "user_settings" ("id", "userId", "theme", "language", "timezone", "defaultTimeframe", "defaultChartType", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING *`,
        [user.id, 'dark', 'pt', 'UTC', '1h', 'candle_solid']
      );

      await client.query('COMMIT');

      return {
        ...user,
        settings: settingsResult.rows[0],
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(id: string) {
    const result = await this.db.query(
      `SELECT u.*,
              json_build_object(
                'id', s.id,
                'userId', s."userId",
                'theme', s.theme,
                'language', s.language,
                'timezone', s.timezone,
                'defaultTimeframe', s."defaultTimeframe",
                'defaultChartType', s."defaultChartType",
                'emailNotifications', s."emailNotifications",
                'priceAlerts', s."priceAlerts",
                'createdAt', s."createdAt",
                'updatedAt', s."updatedAt"
              ) as settings
       FROM "users" u
       LEFT JOIN "user_settings" s ON u.id = s."userId"
       WHERE u.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  async findByEmail(email: string) {
    const result = await this.db.query(
      `SELECT u.*,
              json_build_object(
                'id', s.id,
                'userId', s."userId",
                'theme', s.theme,
                'language', s.language,
                'timezone', s.timezone,
                'defaultTimeframe', s."defaultTimeframe",
                'defaultChartType', s."defaultChartType",
                'emailNotifications', s."emailNotifications",
                'priceAlerts', s."priceAlerts",
                'createdAt', s."createdAt",
                'updatedAt', s."updatedAt"
              ) as settings
       FROM "users" u
       LEFT JOIN "user_settings" s ON u.id = s."userId"
       WHERE u.email = $1`,
      [email]
    );
    return result.rows[0] || null;
  }

  async findByUsername(username: string) {
    const result = await this.db.query(
      `SELECT u.*,
              json_build_object(
                'id', s.id,
                'userId', s."userId",
                'theme', s.theme,
                'language', s.language,
                'timezone', s.timezone,
                'defaultTimeframe', s."defaultTimeframe",
                'defaultChartType', s."defaultChartType",
                'emailNotifications', s."emailNotifications",
                'priceAlerts', s."priceAlerts",
                'createdAt', s."createdAt",
                'updatedAt', s."updatedAt"
              ) as settings
       FROM "users" u
       LEFT JOIN "user_settings" s ON u.id = s."userId"
       WHERE u.username = $1`,
      [username]
    );
    return result.rows[0] || null;
  }

  async updateLastLogin(id: string) {
    return this.db.update('users', { id }, { lastLoginAt: new Date() });
  }

  async updateSettings(userId: string, data: any) {
    return this.db.update('user_settings', { userId }, data);
  }

  async getAllUsers(skip = 0, take = 50) {
    const [usersResult, totalResult] = await Promise.all([
      this.db.query(
        `SELECT id, email, username, "firstName", "lastName", role, "isActive", "createdAt", "lastLoginAt"
         FROM "users"
         ORDER BY "createdAt" DESC
         LIMIT $1 OFFSET $2`,
        [take, skip]
      ),
      this.db.query(`SELECT COUNT(*) as count FROM "users"`),
    ]);

    const users = usersResult.rows;
    const total = parseInt(totalResult.rows[0].count);

    return { users, total, page: Math.floor(skip / take) + 1, pages: Math.ceil(total / take) };
  }

  async updateUser(id: string, data: any) {
    const result = await this.db.query(
      `UPDATE "users"
       SET ${Object.keys(data).map((key, i) => `"${key}" = $${i + 2}`).join(', ')}
       WHERE id = $1
       RETURNING id, email, username, "firstName", "lastName", role, "isActive"`,
      [id, ...Object.values(data)]
    );
    return result.rows[0];
  }

  async deleteUser(id: string) {
    return this.db.delete('users', { id });
  }
}
