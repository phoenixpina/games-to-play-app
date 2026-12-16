const form = document.querySelector('#game-form');
const gameList = document.querySelector('#game-list');
const formMessage = document.querySelector('#form-message');
const listSummary = document.querySelector('#list-summary');
let games = [];
let selectedFilter = 'want-to-play';

async function loadGames() {
  const response = await fetch('/api/games');
  games = await response.json();
  renderGames();
}

function renderGames() {
  const visibleGames = games.filter((game) => {
    return game.status === selectedFilter;
  });

  listSummary.textContent = `${games.filter((game) => game.status === 'want-to-play').length} want to play · ${games.filter((game) => game.status === 'currently-playing').length} currently playing`;
  gameList.replaceChildren();

  if (visibleGames.length === 0) {
    gameList.innerHTML = '<p class="empty-state">No games match this filter.</p>';
    return;
  }

  visibleGames.forEach((game) => gameList.appendChild(createGameCard(game)));
}

function createGameCard(game) {
  const card = document.createElement('article');
  card.className = `game-card ${game.status === 'currently-playing' ? 'currently-playing' : ''}`;

  const heading = document.createElement('div');
  heading.className = 'game-heading';

  const title = document.createElement('h3');
  title.textContent = game.title;
  heading.appendChild(title);

  card.appendChild(heading);

  if (game.notes) {
    const notes = document.createElement('p');
    notes.className = 'notes';
    notes.textContent = game.notes;
    card.appendChild(notes);
  }

  const actions = document.createElement('div');
  actions.className = 'actions';

  const statusButton = document.createElement('button');
  statusButton.className = 'button-secondary';
  statusButton.textContent = game.status === 'currently-playing' ? 'Move to Want to Play' : 'Mark Currently Playing';
  statusButton.addEventListener('click', () => setStatus(
    game.id,
    game.status === 'currently-playing' ? 'want-to-play' : 'currently-playing'
  ));
  actions.appendChild(statusButton);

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
  formMessage.textContent = 'Game added.';
  await loadGames();
}

async function setStatus(id, status) {
  await fetch(`/api/games/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  await loadGames();
}

async function deleteGame(id) {
  if (!window.confirm('Remove this game from everyone’s list?')) return;
  const response = await fetch(`/api/games/${id}`, { method: 'DELETE' });
  if (response.ok) await loadGames();
}

form.addEventListener('submit', addGame);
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
