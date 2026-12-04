// handle HTTP requests/responses
const path = require("path");
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const Note = require("./note");
const NoteRepository = require("./NoteRepository");

const app = express();
app.use(cors());
app.use(express.json());

const notes = new NoteRepository(new Database("notes.db"));

// read all notes
app.get("/api/notes", (req, res) => {
  res.json(notes.findAll());
});

// Get a note by ID
app.get("/api/notes/:id", (req, res) => {
  const note = notes.findById(req.params.id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

// Create
app.post("/api/notes", (req, res) => {
  const { title, content = "" } = req.body;
  if (!Note.isValidTitle(title)) {
    return res
      .status(400)
      .json({ error: "Title is required (max 200 characters)" });
  }
  if (!Note.isValidContent(content)) {
    return res
      .status(400)
      .json({ error: "Content must be text under 10,000 characters" });
  }
  res.status(201).json(notes.create(title.trim(), content));
});

// Update
app.put("/api/notes/:id", (req, res) => {
  const { title, content = "" } = req.body;
  if (!Note.isValidTitle(title)) {
    return res
      .status(400)
      .json({ error: "Title is required (max 200 characters)" });
  }
  if (!Note.isValidContent(content)) {
    return res
      .status(400)
      .json({ error: "Content must be text under 10,000 characters" });
  }
  const note = notes.update(req.params.id, title.trim(), content);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

// DELETE a note
app.delete("/api/notes/:id", (req, res) => {
  if (!notes.delete(req.params.id))
    return res.status(404).json({ error: "Note not found" });
  res.status(204).end();
});

// serve the built Vue app
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// 404 for any other route
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Any other error (bad JSON, database problems, etc.)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  res.status(500).json({ error: "Something went wrong" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`),
);
