import Database from 'better-sqlite3';
import { SchemaSummary, TableSchema } from '@/types';

export function extractSchemaFromDatabase(dbPath: string): SchemaSummary {
  let db: Database.Database | null = null;
  try {
    db = new Database(dbPath, { readonly: true, fileMustExist: true });

    // Fetch user tables from sqlite_master
    const tablesQuery = db.prepare(`
      SELECT name 
      FROM sqlite_master 
      WHERE type='table' 
        AND name NOT LIKE 'sqlite_%' 
      ORDER BY name ASC
    `);
    const tablesList = tablesQuery.all() as { name: string }[];

    const tables: TableSchema[] = [];
    const compactTextLines: string[] = [];

    for (const { name: tableName } of tablesList) {
      // 1. Column details
      const columnsPragma = db.prepare(`PRAGMA table_info("${tableName}")`).all() as {
        cid: number;
        name: string;
        type: string;
        notnull: number;
        dflt_value: any;
        pk: number;
      }[];

      const columns = columnsPragma.map(col => ({
        name: col.name,
        type: col.type || 'TEXT',
        notNull: col.notnull === 1,
        defaultValue: col.dflt_value !== null ? String(col.dflt_value) : null,
        isPrimaryKey: col.pk > 0,
      }));

      // 2. Foreign keys
      const fkPragma = db.prepare(`PRAGMA foreign_key_list("${tableName}")`).all() as {
        id: number;
        seq: number;
        table: string;
        from: string;
        to: string;
        on_update: string;
        on_delete: string;
        match: string;
      }[];

      const foreignKeys = fkPragma.map(fk => ({
        id: fk.id,
        table: fk.table,
        from: fk.from,
        to: fk.to,
      }));

      // 3. Row count estimate
      let rowCount = 0;
      try {
        const countRes = db.prepare(`SELECT COUNT(*) as count FROM "${tableName}"`).get() as { count: number };
        rowCount = countRes ? countRes.count : 0;
      } catch (e) {
        rowCount = 0;
      }

      tables.push({
        name: tableName,
        columns,
        foreignKeys,
        rowCount,
      });

      // Compact representation for LLM prompt
      const colDefs = columns
        .map(c => `${c.name} ${c.type}${c.isPrimaryKey ? ' PRIMARY KEY' : ''}${c.notNull ? ' NOT NULL' : ''}`)
        .join(', ');
      
      const fkDefs = foreignKeys
        .map(fk => `FOREIGN KEY (${fk.from}) REFERENCES ${fk.table}(${fk.to})`)
        .join(', ');

      const tableDefStr = `TABLE ${tableName} (\n  ${colDefs}${fkDefs ? ',\n  ' + fkDefs : ''}\n); -- approx ${rowCount} rows`;
      compactTextLines.push(tableDefStr);
    }

    const compactText = compactTextLines.join('\n\n');

    return {
      tables,
      compactText,
    };
  } finally {
    if (db) {
      db.close();
    }
  }
}
