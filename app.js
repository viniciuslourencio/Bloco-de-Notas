const STORAGE_KEY = 'bloco-de-notas-repositories';
const form = document.querySelector('#repository-form');
const nameInput = document.querySelector('#repository-name');
const urlInput = document.querySelector('#repository-url');
const noteInput = document.querySelector('#repository-note');
const list = document.querySelector('#repository-list');
const count = document.querySelector('#repository-count');
const searchInput = document.querySelector('#search-input');
const message = document.querySelector('#form-message');

function loadRepositories() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(isRepository) : [];
  } catch {
    return [];
  }
}

function isRepository(item) {
  if (!item || typeof item.id !== 'string' ||
    typeof item.name !== 'string' || typeof item.url !== 'string' ||
    typeof item.note !== 'string' || typeof item.createdAt !== 'string') {
    return false;
  }
  try {
    const url = new URL(item.url);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

let repositories = loadRepositories();

function saveRepositories() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(repositories));
    message.textContent = '';
    return true;
  } catch {
    message.textContent = 'Não foi possível salvar. Verifique o espaço disponível no navegador.';
    return false;
  }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase('pt-BR');
  const visibleRepositories = repositories.filter((repository) =>
    `${repository.name} ${repository.url} ${repository.note}`.toLocaleLowerCase('pt-BR').includes(query)
  );
  count.textContent = String(repositories.length);
  list.replaceChildren();

  if (visibleRepositories.length === 0) {
    const empty = makeElement('div', 'empty-state');
    empty.append(makeElement('div', 'empty-icon', query ? '⌕' : '✳'));
    empty.append(makeElement('strong', '', query ? 'Nada encontrado por aqui' : 'Sua lista começa com uma descoberta'));
    empty.append(makeElement('p', '', query
      ? 'Tente buscar por outro nome, link ou anotação.'
      : 'Adicione um repositório que você quer explorar depois.'));
    list.append(empty);
    return;
  }

  visibleRepositories.forEach((repository) => {
    const card = makeElement('article', 'repository-card');
    const top = makeElement('div', 'card-top');
    const heading = makeElement('div');
    const title = makeElement('h3');
    const link = makeElement('a', '', repository.name);
    link.href = repository.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    title.append(link);
    heading.append(title);
    heading.append(makeElement('span', 'repo-url', repository.url));
    top.append(heading);
    card.append(top);

    if (repository.note) card.append(makeElement('p', '', repository.note));

    const bottom = makeElement('div', 'card-bottom');
    const date = new Date(repository.createdAt);
    bottom.append(makeElement('span', 'card-date', Number.isNaN(date.getTime())
      ? 'Adicionado recentemente'
      : `Adicionado em ${date.toLocaleDateString('pt-BR')}`));
    const removeButton = makeElement('button', 'delete-button', 'Remover');
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', `Remover ${repository.name}`);
    removeButton.addEventListener('click', () => removeRepository(repository.id));
    bottom.append(removeButton);
    card.append(bottom);
    list.append(card);
  });
}

function removeRepository(id) {
  const previous = repositories;
  repositories = repositories.filter((repository) => repository.id !== id);
  if (!saveRepositories()) {
    repositories = previous;
    return;
  }
  render();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  message.textContent = '';

  let url;
  try {
    url = new URL(urlInput.value.trim());
  } catch {
    message.textContent = 'Informe um link válido começando com https:// ou http://.';
    urlInput.focus();
    return;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    message.textContent = 'O link precisa começar com https:// ou http://.';
    urlInput.focus();
    return;
  }

  const repository = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: nameInput.value.trim(),
    url: url.href,
    note: noteInput.value.trim(),
    createdAt: new Date().toISOString()
  };
  repositories.unshift(repository);
  if (!saveRepositories()) {
    repositories.shift();
    return;
  }
  form.reset();
  render();
  nameInput.focus();
});

searchInput.addEventListener('input', render);
render();
