let allPokemons = [];

const criteria = {
  query: '',
  sort: 'number',
};

let currentPokemon = null;

const listElement = document.querySelector('#pokemon-list');
const listStatus = document.querySelector('#list-status');
const searchInput = document.querySelector('#search');
const sortButton = document.querySelector('#sort');

function createCard(pokemon) {
  const number = document.createElement('span');
  number.className = 'card-number';
  number.textContent = `#${pokemon.number}`;

  const image = document.createElement('img');
  image.className = 'card-image';
  image.src = pokemon.image;
  image.alt = '';
  image.width = 72;
  image.height = 72;

  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = pokemon.name;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'card';
  button.dataset.id = pokemon.id;
  button.classList.toggle('card-in-team', isInTeam(pokemon.id));
  button.append(number, image, name);

  const item = document.createElement('li');
  item.append(button);
  return item;
}

function renderList(pokemons) {
  listElement.replaceChildren(...pokemons.map(createCard));
  listStatus.textContent = pokemons.length === 0
    ? 'Aucun Pokémon ne correspond à votre recherche.'
    : '';
}

function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function getVisiblePokemons() {
  const query = normalize(criteria.query).trim();
  const digits = query.replace(/^#/, '');
  const byNumber = /^\d+$/.test(digits);

  const found = query === ''
    ? allPokemons.slice()
    : allPokemons.filter((pokemon) => (byNumber
      ? pokemon.id === Number(digits)
      : normalize(pokemon.name).includes(query)));

  if (criteria.sort === 'name') {
    return found.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }
  return found.sort((a, b) => a.id - b.id);
}

function refreshList() {
  renderList(getVisiblePokemons());
}

function setupList() {
  searchInput.addEventListener('input', () => {
    criteria.query = searchInput.value;
    refreshList();
  });

  sortButton.addEventListener('click', () => {
    const byName = criteria.sort === 'number';
    criteria.sort = byName ? 'name' : 'number';
    sortButton.textContent = byName ? 'A' : '#';
    sortButton.dataset.sort = criteria.sort;
    sortButton.setAttribute('aria-label', byName ? 'Trier par numéro' : 'Trier par nom');
    refreshList();
  });

  listElement.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card) {
      return;
    }
    showDetail(Number(card.dataset.id));
  });

  document.querySelector('#detail-prev').addEventListener('click', () => {
    showDetail(currentPokemon.id - 1);
  });
  document.querySelector('#detail-next').addEventListener('click', () => {
    showDetail(currentPokemon.id + 1);
  });
}

function createTypePill(type) {
  const pill = document.createElement('li');
  pill.className = 'type-pill';
  pill.dataset.type = type.key;
  pill.textContent = type.label;
  return pill;
}

function createStatRow(stat) {
  const label = document.createElement('span');
  label.className = 'stat-label';
  label.textContent = stat.label;

  const value = document.createElement('span');
  value.className = 'stat-value';
  value.textContent = String(stat.value).padStart(3, '0');

  const fill = document.createElement('span');
  fill.className = 'stat-fill';
  fill.style.width = `${Math.round((stat.value / 255) * 100)}%`;
  const bar = document.createElement('span');
  bar.className = 'stat-bar';
  bar.append(fill);

  const row = document.createElement('li');
  row.className = 'stat';
  row.append(label, value, bar);
  return row;
}

function showDetail(id) {

  const pokemon = allPokemons.find((item) => item.id === id);
  if (!pokemon) {
    return;
  }
  currentPokemon = pokemon;

  document.querySelector('#view-detail').dataset.type = pokemon.types[0].key;

  document.querySelector('#detail-name').textContent = pokemon.name;
  document.querySelector('#detail-number').textContent = `#${pokemon.number}`;
  document.querySelector('#detail-weight').textContent = pokemon.weight;
  document.querySelector('#detail-height').textContent = pokemon.height;
  document.querySelector('#detail-abilities').textContent = pokemon.abilities.join('\n');
  document.querySelector('#detail-description').textContent = pokemon.description;

  const image = document.querySelector('#detail-image');
  image.src = pokemon.image;
  image.alt = pokemon.name;

  document.querySelector('#detail-types').replaceChildren(...pokemon.types.map(createTypePill));
  document.querySelector('#detail-stats').replaceChildren(...pokemon.stats.map(createStatRow));

  document.querySelector('#detail-prev').disabled = pokemon.id === 1;
  document.querySelector('#detail-next').disabled = pokemon.id === allPokemons.length;

  updateTeamButton(pokemon);
  showView('detail');
}
