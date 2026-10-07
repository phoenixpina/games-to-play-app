const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

let nextId = 3;
let games = [
  {
    id: 1,
    title: 'Example co-op game',
    players: ['You', 'Alex'],
    finished: false
  },
  {
    id: 2,
    title: 'Example single-player game',
    players: ['Jordan'],
    finished: true
  }
];

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/games', (req, res) => {
  res.json(games);
});

app.post('/api/games', (req, res) => {
  const title = String(req.body.title || '').trim();
  const player = String(req.body.player || '').trim();

  if (!title || !player) {
    return res.status(400).json({ error: 'A game title and player name are required.' });
  }

  const existingGame = games.find(
    (game) => game.title.toLowerCase() === title.toLowerCase()
  );

  if (existingGame) {
    if (!existingGame.players.includes(player)) existingGame.players.push(player);
    return res.status(200).json(existingGame);
  }

  const game = {
    id: nextId++,
    title,
    players: [player],
    finished: false
  };

  games.push(game);
  res.status(201).json(game);
});

app.patch('/api/games/:id/finished', (req, res) => {
  const game = games.find((item) => item.id === Number(req.params.id));

  if (!game) return res.status(404).json({ error: 'Game not found.' });

  game.finished = Boolean(req.body.finished);
  res.json(game);
});

app.delete('/api/games/:id', (req, res) => {
  const id = Number(req.params.id);
  const originalLength = games.length;
  games = games.filter((game) => game.id !== id);

  if (games.length === originalLength) {
    return res.status(404).json({ error: 'Game not found.' });
  }

  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Games list running at http://localhost:${PORT}`);
});
