// what a note is and its rules
class Note {
  constructor(id, title, content = "", createdAt = null, updatedAt = null) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static isValidTitle(title) {
    return (
      typeof title === "string" &&
      title.trim().length > 0 &&
      title.length <= 200
    );
  }

  static isValidContent(content) {
    return typeof content === "string" && content.length <= 10000;
  }

  static fromRow(row) {
    if (!row) return null;
    return new Note(
      row.id,
      row.title,
      row.content,
      row.created_at,
      row.updated_at,
    );
  }
}

module.exports = Note;
