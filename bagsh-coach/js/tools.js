const coachPage = document.querySelector('.coach-page');
const THEME_KEY = 'coach-theme';

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (e) {
    return null;
  }
}

function saveTheme(value) {
  try {
    localStorage.setItem(THEME_KEY, value);
  } catch (e) {}
}

const toolBar = document.createElement('div');
toolBar.className = 'coach-tools';
const themeBtn = document.createElement('button');
themeBtn.id = 'theme-btn';
themeBtn.className = 'tool-btn';
themeBtn.type = 'button';
toolBar.appendChild(themeBtn);
document.querySelector('.journey').after(toolBar);

function applyTheme(dark) {
  coachPage.classList.toggle('dark', dark);
  document.body.classList.toggle('coach-dark', dark);
  themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  themeBtn.textContent = dark ? '☀ Гэрэл' : '☾ Харанхуй';
  saveTheme(dark ? 'dark' : 'light');
}

themeBtn.addEventListener('click', () => applyTheme(!coachPage.classList.contains('dark')));

applyTheme(loadTheme() === 'dark');
