import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class WatchlistService {
  constructor(private db: DatabaseService) {}

  async create(userId: string, name: string, symbols: string[]) {
    const result = await this.db.query(
      `INSERT INTO "watchlists" ("userId", name, symbols)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, name, symbols]
    );
    return result.rows[0];
  }

  async findByUser(userId: string) {
    const result = await this.db.query(
      `SELECT * FROM "watchlists"
       WHERE "userId" = $1
       ORDER BY "createdAt" DESC`,
      [userId]
    );
    return result.rows;
  }

  async findById(id: string) {
    return this.db.findOne('watchlists', { id });
  }

  async update(id: string, data: { name?: string; symbols?: string[] }) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map((key, i) => `"${key}" = $${i + 2}`).join(', ');

    const result = await this.db.query(
      `UPDATE "watchlists"
       SET ${setClause}
       WHERE id = $1
       RETURNING *`,
      [id, ...values]
    );
    return result.rows[0];
  }

  async delete(id: string) {
    return this.db.delete('watchlists', { id });
  }

  async addSymbol(id: string, symbol: string) {
    const watchlist = await this.db.findOne('watchlists', { id });

    if (!watchlist.symbols.includes(symbol)) {
      const result = await this.db.query(
        `UPDATE "watchlists"
         SET symbols = array_append(symbols, $1)
         WHERE id = $2
         RETURNING *`,
        [symbol, id]
      );
      return result.rows[0];
    }

    return watchlist;
  }

  async removeSymbol(id: string, symbol: string) {
    const result = await this.db.query(
      `UPDATE "watchlists"
       SET symbols = array_remove(symbols, $1)
       WHERE id = $2
       RETURNING *`,
      [symbol, id]
    );
    return result.rows[0];
  }
}
