let ner = null;
try {
  ner = sessionStorage.getItem("burtgesen");
  sessionStorage.removeItem("burtgesen");
} catch {}

if (ner) {
  document.getElementById("ner").textContent = ner;
  document.getElementById("ok").hidden = false;
} else {
  document.getElementById("none").hidden = false;
}
