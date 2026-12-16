# Games to Play

Games to Play is a small Node.js and Express web application for keeping track of games you want to play and games you are currently playing. Each game can include an optional note, and games can be moved between the two status lists.

## Features

- Add a game with a title and optional notes.
- Choose whether a game is **Want to Play** or **Currently Playing**.
- Move games between the two status lists.
- View each status in its own filter tab.
- Remove games from the list.
- Save games to `games.json` so they persist after the server restarts.
- Responsive layout for desktop and smaller screens.
- Custom game-themed banner and styling.

## Technology

- Node.js
- Express
- HTML, CSS, and browser JavaScript
- JSON file persistence
- Jest tests
- Docker

## Run locally

Install the dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

Open <http://localhost:8080> in a browser.

While editing, use the development script if available:

```bash
npm run dev
```

## Run tests

```bash
npm test
```

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/games` | Return all saved games |
| POST | `/api/games` | Add a game with an optional note and status |
| PATCH | `/api/games/:id/status` | Change a game between the two status lists |
| DELETE | `/api/games/:id` | Remove a game permanently |

## Data persistence

Games are stored in `games.json` in the project root. The server loads this file when it starts and updates it whenever a game is added, moved, or deleted. Keep `games.json` with `server.js` when running or deploying the application.

## Docker

Build the image:

```bash
docker build -t games-to-play .
```

Run the container:

```bash
docker run --rm -p 8080:8080 games-to-play
```

Then open <http://localhost:8080>.

## Project structure

```text
.
├── games.json       # Saved game data
├── server.js        # Express server and API routes
├── public/
│   ├── app.js       # Browser behavior
│   ├── game-banner.webp
│   ├── index.html   # Page structure
│   └── styles.css   # Page styling
└── package.json
```
