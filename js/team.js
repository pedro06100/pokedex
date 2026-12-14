const TEAM_MAX = 6;

let team = [];

function isInTeam(id) {
  return team.includes(id);
}

function removeFromTeam(id) {
  team = team.filter((memberId) => memberId !== id);
}

function addToTeam(id) {
  const pokemon = allPokemons.find((item) => item.id === id);
  const name = pokemon ? pokemon.name : `Le Pokémon n° ${id}`;

  if (isInTeam(id)) {
    return { ok: false, message: `${name} est déjà dans votre équipe.` };
  }
  if (team.length >= TEAM_MAX) {
    return { ok: false, message: `Équipe complète (${TEAM_MAX}/${TEAM_MAX}) : retirez un Pokémon depuis Mon équipe.` };
  }
  team.push(id);
  return { ok: true, message: `${name} rejoint votre équipe !` };
}

function showDetailMessage(text) {
  const message = document.querySelector('#detail-message');
  message.textContent = text;
  message.hidden = text === '';
}

function updateTeamButton(pokemon) {
  const button = document.querySelector('#team-toggle');

  button.classList.remove('button-outline');
  button.disabled = false;
  showDetailMessage('');

  if (isInTeam(pokemon.id)) {
    button.textContent = "Dans l'équipe · Retirer";
    button.classList.add('button-outline');
    return;
  }
  button.textContent = "Ajouter à l'équipe";
  if (team.length >= TEAM_MAX) {
    button.disabled = true;
    showDetailMessage(`Équipe complète (${TEAM_MAX}/${TEAM_MAX}) : retirez un Pokémon depuis Mon équipe.`);
  }
}

function renderTeam() {
  document.querySelector('#team-count').textContent = team.length;
  document.querySelector('#team-count-badge').textContent = team.length;

  document.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('card-in-team', isInTeam(Number(card.dataset.id)));
  });

  document.querySelector('#team-form button').disabled = team.length === 0;

  const members = team
    .map((id) => allPokemons.find((pokemon) => pokemon.id === id))
    .filter(Boolean);
  const slots = [];
  for (let index = 0; index < TEAM_MAX; index += 1) {
    slots.push(members[index] ? createSlot(members[index]) : createEmptySlot());
  }
  document.querySelector('#team-slots').replaceChildren(...slots);

  renderSummary(members);
}

function setupTeam() {
  document.querySelector('#team-toggle').addEventListener('click', () => {
    if (isInTeam(currentPokemon.id)) {
      removeFromTeam(currentPokemon.id);
      renderTeam();
      updateTeamButton(currentPokemon);
      return;
    }
    const result = addToTeam(currentPokemon.id);
    renderTeam();
    updateTeamButton(currentPokemon);
    showDetailMessage(result.message);
  });

  document.querySelector('#team-slots').addEventListener('click', (event) => {
    const button = event.target.closest('.slot-remove');
    if (!button) {
      return;
    }
    removeFromTeam(Number(button.dataset.id));
    renderTeam();
  });

  document.querySelector('#team-form').addEventListener('submit', (event) => {
    event.preventDefault();
  });

  renderTeam();
}

function createSlot(pokemon) {
  const image = document.createElement('img');
  image.className = 'slot-image';
  image.src = pokemon.image;
  image.alt = '';
  image.width = 40;
  image.height = 40;

  const number = document.createElement('span');
  number.className = 'slot-number';
  number.textContent = `#${pokemon.number}`;

  const name = document.createElement('span');
  name.className = 'slot-name';
  name.textContent = pokemon.name;

  const type = document.createElement('span');
  type.className = 'slot-type type-pill';
  type.textContent = pokemon.types[0].label;
  type.dataset.type = pokemon.types[0].key;

  const text = document.createElement('span');
  text.className = 'slot-text';
  text.append(number, name, type);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'slot-remove';
  remove.textContent = '×';
  remove.dataset.id = pokemon.id;
  remove.setAttribute('aria-label', `Retirer ${pokemon.name} de l'équipe`);

  const slot = document.createElement('li');
  slot.className = 'slot';
  slot.append(image, text, remove);
  return slot;
}

function createEmptySlot() {
  const slot = document.createElement('li');
  slot.className = 'slot slot-empty';
  slot.textContent = 'Emplacement libre';
  return slot;
}

function renderSummary(members) {
  const summary = document.querySelector('#team-summary');

  if (members.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'summary-empty';
    empty.textContent = 'Ajoutez des Pokémon depuis leur fiche : le résumé apparaîtra ici.';
    summary.replaceChildren(empty);
    return;
  }

  const types = new Map();
  members.forEach((pokemon) => {
    pokemon.types.forEach((type) => types.set(type.key, type));
  });
  const typeList = document.createElement('ul');
  typeList.className = 'summary-types';
  typeList.append(...[...types.values()].map(createTypePill));

  const totals = members.map((pokemon) => pokemon.stats.reduce((sum, stat) => sum + stat.value, 0));
  const average = Math.round(totals.reduce((sum, total) => sum + total, 0) / members.length);

  const strong = document.createElement('strong');
  strong.textContent = average;
  const line = document.createElement('p');
  line.className = 'summary-empty';
  line.append('Moyenne du total des statistiques : ', strong);

  summary.replaceChildren(typeList, line);
}
