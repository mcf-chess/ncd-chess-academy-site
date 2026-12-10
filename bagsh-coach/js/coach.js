const profileStatus = document.getElementById('profile-status');
const profile = document.getElementById('profile');
const pager = document.getElementById('profile-pager');

function fillProfile(coach) {
  document.title = coach.name + ' | NCD Chess Academy';
  document.getElementById('crumb-name').textContent = coach.name;

  const photo = document.getElementById('p-photo');
  photo.src = coach.photo;
  photo.alt = coach.name;

  document.getElementById('p-title').textContent = coach.title;
  document.getElementById('p-role').textContent = coach.role;
  document.getElementById('p-name').textContent = coach.name;
  document.getElementById('p-bio').textContent = coach.bio;
  document.getElementById('p-level').textContent = coach.level;
  document.getElementById('p-count').textContent =
    typeof coach.experienceCount === 'number' ? coach.experienceCount + ' газар' : '—';
  document.getElementById('p-updated').textContent = formatDate(coach.updatedAt);

  const online = document.getElementById('p-online');
  online.textContent = coach.onlineLessons ? 'Заадаг' : 'Заадаггүй';
  online.className = 'badge ' + (coach.onlineLessons ? 'badge-yes' : 'badge-no');

  const list = document.getElementById('p-experience');
  list.textContent = '';
  (coach.experience || []).forEach(item => list.appendChild(el('li', '', item)));

  journeyState.coach = String(coach.id);
  updateJourneyLinks();
}

function showPicker(coaches) {
  const picker = document.getElementById('coach-picker');
  picker.textContent = '';
  coaches.forEach(c => {
    const link = el('a', 'picker-link');
    link.href = 'coach.html?id=' + c.id;
    link.appendChild(el('b', '', c.name));
    link.appendChild(el('small', '', c.title + ' · ' + c.level));
    picker.appendChild(link);
  });
  picker.hidden = coaches.length === 0;
}

function fillPager(coaches, index) {
  const prev = coaches[(index - 1 + coaches.length) % coaches.length];
  const next = coaches[(index + 1) % coaches.length];
  const prevLink = document.getElementById('prev-link');
  const nextLink = document.getElementById('next-link');
  prevLink.href = 'coach.html?id=' + prev.id;
  prevLink.querySelector('span').textContent = prev.name;
  nextLink.href = 'coach.html?id=' + next.id;
  nextLink.querySelector('span').textContent = next.name;
  pager.hidden = coaches.length < 2;
}

async function loadProfile() {
  const idText = new URLSearchParams(location.search).get('id');
  const id = Number(idText);
  setStatus(profileStatus, 'loading', 'Багшийн мэдээллийг ачаалж байна…');

  try {
    const coaches = await getJsonArray('data/coaches.json');
    const index = coaches.findIndex(c => c.id === id);

    if (index === -1) {

      setStatus(profileStatus, 'empty', idText === null
        ? 'Танилцах багшаа доороос сонгоно уу.'
        : 'Ийм дугаартай багш олдсонгүй. Доороос сонгоно уу.');
      showPicker(coaches);
      return;
    }

    fillProfile(coaches[index]);
    fillPager(coaches, index);
    profile.hidden = false;
    profileStatus.textContent = '';
    profileStatus.className = 'status';
  } catch (err) {
    setStatus(profileStatus, 'error', err.message);
  }
}

loadProfile();
