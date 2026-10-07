const form = document.querySelector('#game-form');
const gameList = document.querySelector('#game-list');
const formMessage = document.querySelector('#form-message');
const listSummary = document.querySelector('#list-summary');
let games = [];
let selectedFilter = 'all';

async function loadGames() {
  const response = await fetch('/api/games');
  games = await response.json();
  renderGames();
}

function renderGames() {
  const visibleGames = games.filter((game) => {
    if (selectedFilter === 'finished') return game.finished;
    if (selectedFilter === 'unfinished') return !game.finished;
    return true;
  });

  listSummary.textContent = `${games.filter((game) => !game.finished).length} still to play · ${games.filter((game) => game.finished).length} finished`;
  gameList.replaceChildren();

  if (visibleGames.length === 0) {
    gameList.innerHTML = '<p class="empty-state">No games match this filter.</p>';
    return;
  }

  visibleGames.forEach((game) => gameList.appendChild(createGameCard(game)));
}

function createGameCard(game) {
  const card = document.createElement('article');
  card.className = `game-card ${game.finished ? 'finished' : ''}`;

  const heading = document.createElement('div');
  heading.className = 'game-heading';

  const title = document.createElement('h3');
  title.textContent = game.title;
  heading.appendChild(title);

  const status = document.createElement('span');
  status.className = 'status';
  status.textContent = game.finished ? 'Finished' : 'Want to play';
  heading.appendChild(status);
  card.appendChild(heading);

  const players = document.createElement('p');
  players.className = 'players';
  players.textContent = `Players interested: ${game.players.join(', ')}`;
  card.appendChild(players);

  const actions = document.createElement('div');
  actions.className = 'actions';

  const finishedButton = document.createElement('button');
  finishedButton.className = 'button-secondary';
  finishedButton.textContent = game.finished ? 'Mark as unfinished' : 'Mark finished';
  finishedButton.addEventListener('click', () => setFinished(game.id, !game.finished));
  actions.appendChild(finishedButton);

  const deleteButton = document.createElement('button');
  deleteButton.className = 'button-danger';
  deleteButton.textContent = 'Remove entirely';
  deleteButton.addEventListener('click', () => deleteGame(game.id));
  actions.appendChild(deleteButton);

  card.appendChild(actions);
  return card;
}

async function addGame(event) {
  event.preventDefault();
  formMessage.textContent = '';

  const response = await fetch('/api/games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(form)))
  });

  const result = await response.json();
  if (!response.ok) {
    formMessage.textContent = result.error || 'Could not add the game.';
    return;
  }

  form.reset();
  document.querySelector('#player').value = 'You';
  formMessage.textContent = result.players.length > 1
    ? 'Game updated with another interested player.'
    : 'Game added.';
  await loadGames();
}

async function setFinished(id, finished) {
  await fetch(`/api/games/${id}/finished`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ finished })
  });
  await loadGames();
}

async function deleteGame(id) {
  if (!window.confirm('Remove this game from everyone’s list?')) return;
  const response = await fetch(`/api/games/${id}`, { method: 'DELETE' });
  if (response.ok) await loadGames();
}

form.addEventListener('submit', addGame);
document.querySelector('#refresh-button').addEventListener('click', loadGames);
document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    selectedFilter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    renderGames();
  });
});

loadGames().catch(() => {
  gameList.innerHTML = '<p class="message">Could not load games.</p>';
});
