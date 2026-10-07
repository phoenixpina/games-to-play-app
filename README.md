# Games to Play

A shared game list built with the same simple stack as the bulletin-board template:

- Node.js and Express
- Browser HTML, CSS, and JavaScript
- JSON API routes
- In-memory data storage
- Optional Docker support

## Run locally

```bash
npm install
npm start
```

Open <http://localhost:8080>.

Use `npm run dev` while editing to restart the server automatically.

## Features

- Add a game for yourself or another player.
- Add another player to an existing game by submitting the same title with a different player name.
- Mark a game finished or unfinished.
- Filter games by all, unfinished, or finished.
- Remove a game entirely from everyone’s list.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/games` | Return all games |
| POST | `/api/games` | Add a game or add a player to an existing game |
| PATCH | `/api/games/:id/finished` | Mark a game finished or unfinished |
| DELETE | `/api/games/:id` | Remove a game entirely |

## Important limitation

The current version stores data in memory, so the list resets when the server restarts. For real multi-user accounts and permanent data, replace the `games` array in `server.js` with a database and add authentication.

## Docker

```bash
docker build -t games-to-play .
docker run --rm -p 8080:8080 games-to-play
```
