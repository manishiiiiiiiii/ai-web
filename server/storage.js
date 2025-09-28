import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class Storage {
  constructor() {
    this.db = new Database(path.join(__dirname, '..', 'data', 'comet.db'));
    this.initTables();
  }

  initTables() {
    // Workspaces table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS workspaces (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Browsing history
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workspace_id TEXT,
        url TEXT NOT NULL,
        title TEXT,
        visited_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (workspace_id) REFERENCES workspaces (id)
      )
    `);

    // AI memory/context
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workspace_id TEXT,
        content TEXT NOT NULL,
        embedding BLOB,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (workspace_id) REFERENCES workspaces (id)
      )
    `);

    // Summaries cache
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        content_hash TEXT NOT NULL,
        summary TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(url, content_hash)
      )
    `);
  }

  // Workspace operations
  createWorkspace(id, name, url = null) {
    const stmt = this.db.prepare(`
      INSERT INTO workspaces (id, name, url) VALUES (?, ?, ?)
    `);
    return stmt.run(id, name, url);
  }

  getWorkspaces() {
    const stmt = this.db.prepare(`
      SELECT * FROM workspaces ORDER BY created_at DESC
    `);
    return stmt.all();
  }

  updateWorkspace(id, updates) {
    const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates);
    const stmt = this.db.prepare(`
      UPDATE workspaces SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `);
    return stmt.run(...values, id);
  }

  deleteWorkspace(id) {
    const stmt = this.db.prepare(`DELETE FROM workspaces WHERE id = ?`);
    return stmt.run(id);
  }

  // History operations
  addHistory(workspaceId, url, title = null) {
    const stmt = this.db.prepare(`
      INSERT INTO history (workspace_id, url, title) VALUES (?, ?, ?)
    `);
    return stmt.run(workspaceId, url, title);
  }

  getHistory(workspaceId = null, limit = 100) {
    let query = 'SELECT * FROM history';
    let params = [];
    
    if (workspaceId) {
      query += ' WHERE workspace_id = ?';
      params.push(workspaceId);
    }
    
    query += ' ORDER BY visited_at DESC LIMIT ?';
    params.push(limit);
    
    const stmt = this.db.prepare(query);
    return stmt.all(...params);
  }

  // Memory operations
  addMemory(workspaceId, content, embedding = null) {
    const stmt = this.db.prepare(`
      INSERT INTO memory (workspace_id, content, embedding) VALUES (?, ?, ?)
    `);
    return stmt.run(workspaceId, content, embedding);
  }

  getMemory(workspaceId, limit = 50) {
    const stmt = this.db.prepare(`
      SELECT * FROM memory 
      WHERE workspace_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    return stmt.all(workspaceId, limit);
  }

  // Summary cache operations
  getCachedSummary(url, contentHash) {
    const stmt = this.db.prepare(`
      SELECT summary FROM summaries 
      WHERE url = ? AND content_hash = ?
    `);
    const result = stmt.get(url, contentHash);
    return result ? result.summary : null;
  }

  cacheSummary(url, contentHash, summary) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO summaries (url, content_hash, summary) 
      VALUES (?, ?, ?)
    `);
    return stmt.run(url, contentHash, summary);
  }

  close() {
    this.db.close();
  }
}

export default Storage;

