// saving/loading notes from SQLite
const Note = require("./note");

class NoteRepository {
  constructor(db) {
    this.db = db;
    this.createTable();
  }

  createTable() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  findAll() {
    return this.db
      .prepare("SELECT * FROM notes ORDER BY updated_at DESC, id DESC")
      .all()
      .map(Note.fromRow);
  }

  findById(id) {
    return Note.fromRow(
      this.db.prepare("SELECT * FROM notes WHERE id = ?").get(id),
    );
  }

  create(title, content = "") {
    const result = this.db
      .prepare("INSERT INTO notes (title, content) VALUES (?, ?)")
      .run(title, content);
    return this.findById(result.lastInsertRowid);
  }

  update(id, title, content = "") {
    const result = this.db
      .prepare(
        "UPDATE notes SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      )
      .run(title, content, id);
    return result.changes > 0 ? this.findById(id) : null;
  }

  delete(id) {
    return (
      this.db.prepare("DELETE FROM notes WHERE id = ?").run(id).changes > 0
    );
  }
}

module.exports = NoteRepository;
