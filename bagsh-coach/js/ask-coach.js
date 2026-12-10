const params = new URLSearchParams(location.search);

const JSON_SOURCES = {
  ok: 'data/coaches.json',
  empty: 'data/coaches-empty.json',
  wrong: 'data/no-such-file.json'
};
const source = JSON_SOURCES[params.get('test')] || JSON_SOURCES.ok;

const guideStatus = document.getElementById('guide-status');
const guideContainer = document.getElementById('guide-container');

async function loadGuide() {
  setStatus(guideStatus, 'loading', 'Мэдээлэл ачаалж байна…');
  try {
    const res = await request('partials/coach-guide.html');
    if (!res.ok) {
      throw new Error('HTTP ' + res.status + ': HTML хэсэг олдсонгүй');
    }

    guideContainer.innerHTML = await res.text();
    guideStatus.textContent = '';
    guideStatus.className = 'status';
  } catch (err) {
    setStatus(guideStatus, 'error', err.message);
  }
}

const tableStatus = document.getElementById('table-status');
const table = document.getElementById('coach-table');
const rows = document.getElementById('coach-rows');
const coachSelect = document.getElementById('coach');

function renderCoaches(coaches) {
  rows.textContent = '';
  coaches.forEach(coach => {
    const tr = document.createElement('tr');

    const nameCell = document.createElement('td');
    const link = el('a', '', coach.name);
    link.href = 'coach.html?id=' + coach.id;
    nameCell.appendChild(link);
    tr.appendChild(nameCell);

    tr.appendChild(el('td', '', coach.title));
    tr.appendChild(el('td', '', coach.level));

    tr.appendChild(el('td', 'num',
      typeof coach.experienceCount === 'number' ? coach.experienceCount + ' газар' : '—'));

      const badgeCell = document.createElement('td');
      const isOnline = coach.onlineLessons === true;
      badgeCell.appendChild(el('span', 'badge ' + (isOnline ? 'badge-yes' : 'badge-no'),
      typeof coach.onlineLessons === 'boolean' ? (isOnline ? 'Заадаг' : 'Заадаггүй') : '—'));
    tr.appendChild(badgeCell);

    tr.appendChild(el('td', '', formatDate(coach.updatedAt)));

    rows.appendChild(tr);
  });
}

function fillCoachSelect(coaches) {
  coachSelect.textContent = '';
  const first = el('option', '', coaches.length ? 'Багшаа сонгоно уу' : 'Сонгох багш алга');
  first.value = '';
  coachSelect.appendChild(first);

  coaches.forEach(c => {
    const opt = el('option', '', c.name + ' (' + c.title + ')');
    opt.value = c.id;
    coachSelect.appendChild(opt);
  });

  if (journeyState.coach) coachSelect.value = journeyState.coach;
}

async function loadCoaches() {
  setStatus(tableStatus, 'loading', 'Багш нарын мэдээллийг ачаалж байна…');
  table.hidden = true;

  try {
    const data = await getJsonArray(source);
    fillCoachSelect(data);

    if (data.length === 0) {
      setStatus(tableStatus, 'empty', 'Одоогоор бүртгэлтэй багш алга.');
      return;
    }

    renderCoaches(data);
    table.hidden = false;
    setStatus(tableStatus, 'success', data.length + ' багшийн мэдээллийг ачааллаа.');
  } catch (err) {
    fillCoachSelect([]);
    setStatus(tableStatus, 'error', err.message);
  }
}

const form = document.getElementById('question-form');
const submitBtn = document.getElementById('submit-btn');
const postStatus = document.getElementById('post-status');
const postResult = document.getElementById('post-result');
const postRequest = document.getElementById('post-request');
const postResponse = document.getElementById('post-response');
const ENDPOINT = '/api/questions';

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    coachId: form.coach.value === '' ? null : Number(form.coach.value),
    topic: form.topic.value,
    format: form.format.value || null,
    message: form.message.value.trim(),
    wantsReply: form.wantsReply.checked,
    sentAt: new Date().toISOString()
  };

  setStatus(postStatus, 'loading', 'Илгээж байна…');
  submitBtn.disabled = true;
  postResult.hidden = false;
  postRequest.textContent = 'POST ' + ENDPOINT + '\n' + JSON.stringify(payload, null, 2);
  postResponse.textContent = '…';

  try {
    const res = await request(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    let data = null;
    try {
      data = await res.json();
    } catch (e) {

    }
    postResponse.textContent = 'HTTP ' + res.status + '\n' + JSON.stringify(data, null, 2);

    if (res.ok && data && data.ok) {
      setStatus(postStatus, 'success',
        data.message + '. Туршилтын сервер тул мэдээлэл бодитоор хадгалагдаагүй.');
      form.reset();
    } else {
      let reason;
      if (data && data.errors) {
        reason = data.errors.join('; ');
      } else if (res.status === 405) {
        reason = 'Энэ сервер POST хүлээж авдаггүй. "node server.js"-ээр ажиллуулна уу';
      } else {
        reason = 'Сервер JSON хариу буцаасангүй';
      }
      setStatus(postStatus, 'error', 'HTTP ' + res.status + ': ' + reason);
    }
  } catch (err) {
    postResponse.textContent = '(хариу ирээгүй)';
    setStatus(postStatus, 'error', err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

if (journeyState.format) form.format.value = journeyState.format;

loadGuide();
loadCoaches();
