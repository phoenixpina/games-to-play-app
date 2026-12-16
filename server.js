const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 8080;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'games.json');

function normalizeStatus(status) {
  return status === 'currently-playing' ? 'currently-playing' : 'want-to-play';
}

function loadGames() {
  if (!fs.existsSync(DATA_FILE)) return [];

  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (error) {
    console.error('Could not read games.json. Starting with an empty list.', error);
    return [];
  }
}

function saveGames() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(games, null, 2));
}

let games = loadGames();
let nextId = games.reduce((highestId, game) => Math.max(highestId, game.id), 0) + 1;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/games', (req, res) => {
  res.json(games);
});

app.post('/api/games', (req, res) => {
  const title = String(req.body.title || '').trim();
  const notes = String(req.body.notes || '').trim();

  if (!title) {
    return res.status(400).json({ error: 'A game title is required.' });
  }

  const existingGame = games.find(
    (game) => game.title.toLowerCase() === title.toLowerCase()
  );

  if (existingGame) {
    return res.status(200).json(existingGame);
  }

  const game = {
    id: nextId++,
    title,
    notes,
    status: normalizeStatus(req.body.status)
  };

  games.push(game);
  saveGames();
  res.status(201).json(game);
});

app.patch('/api/games/:id/status', (req, res) => {
  const game = games.find((item) => item.id === Number(req.params.id));

  if (!game) return res.status(404).json({ error: 'Game not found.' });

  if (!['want-to-play', 'currently-playing'].includes(req.body.status)) {
    return res.status(400).json({ error: 'Invalid game status.' });
  }

  game.status = req.body.status;
  saveGames();
  res.json(game);
});

app.delete('/api/games/:id', (req, res) => {
  const id = Number(req.params.id);
  const originalLength = games.length;
  games = games.filter((game) => game.id !== id);

  if (games.length === originalLength) {
    return res.status(404).json({ error: 'Game not found.' });
  }

  saveGames();
  res.status(204).end();
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Games list running at http://localhost:${PORT}`);
  });
}

module.exports = { app, normalizeStatus };
