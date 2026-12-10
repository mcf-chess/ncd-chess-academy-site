
const search = document.getElementById("search");
const items = document.querySelectorAll(".faq");
const empty = document.getElementById("empty");
const count = document.getElementById("faq-count");

search.addEventListener("input", () => {
  const q = search.value.toLowerCase().trim();
  let n = 0;

  items.forEach(d => {
    const match = d.textContent.toLowerCase().includes(q);
    d.hidden = !match;
    if (match) n++;
  });

  empty.hidden = n > 0;
  count.textContent = q ? `${n} илэрц олдлоо` : `${items.length} асуулт`;
});

// Нэг асуулт нээхэд бусдыг нь хаана
items.forEach(d => d.addEventListener("toggle", () => {
  if (d.open) items.forEach(o => { if (o !== d) o.open = false; });
}));
