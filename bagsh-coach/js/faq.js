const queryInput = document.getElementById('faq-query');
const faqItems = document.querySelectorAll('.faq-item');
const faqGroups = document.querySelectorAll('.faq-group');
const faqCount = document.getElementById('faq-count');
const faqEmpty = document.getElementById('faq-empty');

function searchFaq() {
  const query = queryInput.value.trim().toLowerCase();
  let shown = 0;

  faqItems.forEach(item => {
    const text = item.textContent.toLowerCase();
    const match = query === '' || text.includes(query);
    item.hidden = !match;
    if (match) shown = shown + 1;

    if (query !== '') item.open = match;
  });

  faqGroups.forEach(group => {
    group.hidden = group.querySelectorAll('.faq-item:not([hidden])').length === 0;
  });

  faqCount.textContent = query === '' ? '' : shown + ' асуулт олдлоо';
  faqEmpty.hidden = shown !== 0;
}

queryInput.addEventListener('input', searchFaq);
