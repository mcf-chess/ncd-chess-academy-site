const chips = document.querySelectorAll('.chip');
const cards = document.querySelectorAll('.coach-card');
const countEl = document.getElementById('coach-count');
const emptyEl = document.getElementById('filter-empty');
const searchInput = document.getElementById('coach-search');
let currentLevel = 'all';

function applyFilter() {
  const query = searchInput.value.trim().toLowerCase();
  let shown = 0;

  cards.forEach(card => {
    const levelMatch = currentLevel === 'all' || card.dataset.levels.split(' ').includes(currentLevel);
    const textMatch = query === '' || card.querySelector('.flip').textContent.toLowerCase().includes(query);
    card.hidden = !(levelMatch && textMatch);
    if (!card.hidden) shown = shown + 1;
  });

  countEl.textContent = shown + ' багш';
  emptyEl.hidden = shown !== 0;
  chips.forEach(chip => {
    chip.setAttribute('aria-pressed', chip.dataset.level === currentLevel ? 'true' : 'false');
  });
}

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    currentLevel = chip.dataset.level;
    applyFilter();
  });
});

searchInput.addEventListener('input', applyFilter);

cards.forEach(card => {
  const flipBtn = card.querySelector('.flip-btn');
  let timer;

  function setFlip(on) {
    card.classList.toggle('flipped', on);
    flipBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    clearTimeout(timer);
    if (on) timer = setTimeout(() => setFlip(false), 5000);
  }

  flipBtn.addEventListener('click', () => setFlip(!card.classList.contains('flipped')));
  card.querySelector('.coach-photo').addEventListener('click', () => setFlip(true));
  card.addEventListener('mouseleave', () => setFlip(false));
});
