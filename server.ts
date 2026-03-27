import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("seo_intel.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    domain TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS saved_keywords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL,
    volume INTEGER,
    difficulty INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/projects", (req, res) => {
    const projects = db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
    res.json(projects);
  });

  app.post("/api/projects", (req, res) => {
    const { name, domain } = req.body;
    const info = db.prepare("INSERT INTO projects (name, domain) VALUES (?, ?)").run(name, domain);
    res.json({ id: info.lastInsertRowid, name, domain });
  });

  app.get("/api/keywords", (req, res) => {
    const keywords = db.prepare("SELECT * FROM saved_keywords ORDER BY created_at DESC").all();
    res.json(keywords);
  });

  app.post("/api/keywords", (req, res) => {
    const { keyword, volume, difficulty } = req.body;
    const info = db.prepare("INSERT INTO saved_keywords (keyword, volume, difficulty) VALUES (?, ?, ?)").run(keyword, volume, difficulty);
    res.json({ id: info.lastInsertRowid, keyword, volume, difficulty });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
