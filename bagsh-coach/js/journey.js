const journeyParams = new URLSearchParams(location.search);

function cleanCoach(value) {
  return /^\d+$/.test(value || '') ? value : null;
}
function cleanFormat(value) {
  return value === 'private' || value === 'group' ? value : null;
}

const journeyState = {
  coach: cleanCoach(journeyParams.get('coach') || journeyParams.get('id')),
  format: cleanFormat(journeyParams.get('format'))
};

function updateJourneyLinks() {
  document.querySelectorAll('a[data-keep]').forEach(link => {
    if (!link.dataset.base) {
      link.dataset.base = link.getAttribute('href');
    }
    const base = link.dataset.base;
    const query = new URLSearchParams();

    link.dataset.keep.split(',').forEach(key => {
      const value = journeyState[key];
      if (!value) return;

      const name = base === 'coach.html' && key === 'coach' ? 'id' : key;
      query.set(name, value);
    });

    const text = query.toString();
    link.href = text ? base + '?' + text : base;
  });
}

updateJourneyLinks();
