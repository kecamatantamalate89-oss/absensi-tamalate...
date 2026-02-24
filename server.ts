import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const db = new Database("attendance.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT,
    name TEXT,
    nip TEXT,
    location TEXT,
    coords TEXT,
    photo TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.post("/api/attendance", async (req, res) => {
    const { type, name, nip, location, coords, photo } = req.body;
    
    try {
      // Save photo to file
      let photoUrl = photo; // Default to base64 if saving fails
      if (photo && photo.startsWith('data:image')) {
        const base64Data = photo.replace(/^data:image\/\w+;base64,/, "");
        const fileName = `absen_${Date.now()}_${nip}.jpg`;
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, base64Data, 'base64');
        
        // Generate public URL
        const baseUrl = process.env.APP_URL || `http://localhost:3000`;
        photoUrl = `${baseUrl}/uploads/${fileName}`;
      }

      // Save to local SQLite
      const stmt = db.prepare(`
        INSERT INTO attendance (type, name, nip, location, coords, photo)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const info = stmt.run(type, name, nip, location, coords, photoUrl);

      // Forward to Google Apps Script if URL is configured
      const gasUrl = process.env.GOOGLE_SCRIPT_URL;
      if (gasUrl && gasUrl.startsWith('http')) {
        try {
          await fetch(gasUrl, {
            method: 'POST',
            body: JSON.stringify({ type, name, nip, location, coords, photo }), // Send original base64 photo
            headers: { 'Content-Type': 'application/json' }
          });
          console.log("Data forwarded to Google Apps Script with base64 photo");
        } catch (gasError) {
          console.error("Failed to forward to GAS:", gasError);
        }
      }
      
      res.json({ success: true, id: info.lastInsertRowid, photoUrl });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to save attendance" });
    }
  });

  // Serve uploads statically
  app.use("/uploads", express.static(uploadsDir));

  app.get("/api/attendance", (req, res) => {
    try {
      const stmt = db.prepare("SELECT * FROM attendance ORDER BY timestamp DESC");
      const rows = stmt.all();
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch attendance" });
    }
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
