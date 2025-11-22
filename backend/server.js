const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Setup
const db = new Database('roleplays.db');

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS roleplays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    eventType TEXT NOT NULL,
    scenarioTitle TEXT NOT NULL,
    score INTEGER NOT NULL,
    feedback TEXT,
    strengths TEXT, -- JSON string
    weaknesses TEXT, -- JSON string
    transcript TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Routes

// GET: Fetch all past roleplays
app.get('/api/roleplays', (req, res) => {
    try {
        const stmt = db.prepare('SELECT * FROM roleplays ORDER BY timestamp DESC');
        const rows = stmt.all();
        // Parse JSON strings back to arrays
        const results = rows.map(row => ({
            ...row,
            strengths: JSON.parse(row.strengths || '[]'),
            weaknesses: JSON.parse(row.weaknesses || '[]')
        }));
        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch roleplays' });
    }
});

// POST: Save a new roleplay result
app.post('/api/roleplays', (req, res) => {
    const { eventType, scenarioTitle, score, feedback, strengths, weaknesses, transcript } = req.body;

    try {
        const stmt = db.prepare(`
      INSERT INTO roleplays (eventType, scenarioTitle, score, feedback, strengths, weaknesses, transcript)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

        const info = stmt.run(
            eventType,
            scenarioTitle,
            score,
            feedback,
            JSON.stringify(strengths),
            JSON.stringify(weaknesses),
            transcript
        );

        res.json({ id: info.lastInsertRowid, success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to save roleplay' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
