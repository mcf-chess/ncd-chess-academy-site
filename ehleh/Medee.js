// Мэдээ, зөвлөмж (Medee.html)
// data/medee.json-оос мэдээг уншиж, ангилал, хайлтаар шүүнэ.
// Эхлээд 6 мэдээ харуулж, "Илүү үзүүлэх" товчоор нэмнэ.

(function () {
  var list = document.getElementById("news-list");
  if (!list || !window.ganaaData) return;

  var filterBox = document.getElementById("news-filters");
  var searchInput = document.getElementById("news-search");
  var countEl = document.getElementById("news-count");
  var moreButton = document.getElementById("news-more");
  var dialog = document.getElementById("news-dialog");

  var PAGE_SIZE = 6;     // Нэг удаа харуулах мэдээний тоо

  var items = [];        // Бүх мэдээ (шинэ нь эхэнд)
  var category = "all";  // Сонгосон ангилал
  var shown = PAGE_SIZE; // Одоо хэдийг харуулж байгаа
  var lastButton = null; // Цонх хаагдахад фокусыг буцаах товч

  // ---------- Шүүх ----------

  // Ангилал ба хайлтын үгэнд тохирсон мэдээнүүд
  function findMatches() {
    var word = searchInput.value.trim().toLowerCase();

    return items.filter(function (item) {
      if (category !== "all" && item.category !== category) return false;
      if (word === "") return true;

      var text = (item.title + " " + item.summary + " " + item.body).toLowerCase();
      return text.indexOf(word) !== -1;
    });
  }

  // ---------- Жагсаалт зурах ----------

  function draw() {
    var found = findMatches();
    list.innerHTML = "";

    if (found.length === 0) {
      window.ganaaData.showState(list, "empty", "Таны хайлтад тохирох мэдээ олдсонгүй. Өөр ангилал сонгох эсвэл хайлтаа өөрчилнө үү.");
      countEl.textContent = "0 мэдээ олдлоо";
      moreButton.hidden = true;
      return;
    }

    // Шинээр нэмэгдсэн картууд л дарааллаар гарч ирнэ
    found.slice(0, shown).forEach(function (item, i) {
      var card = window.ganaaData.newsCard(item, openDialog);
      card.style.setProperty("--i", i < shown - PAGE_SIZE ? 0 : i - (shown - PAGE_SIZE));
      list.appendChild(card);
    });

    var visible = Math.min(shown, found.length);
    countEl.textContent = found.length + " мэдээнээс " + visible + "-г харуулж байна";
    moreButton.hidden = visible >= found.length;
  }

  // ---------- Дэлгэрэнгүй цонх ----------

  function openDialog(item, button) {
    lastButton = button;

    var meta = document.getElementById("dialog-meta");
    meta.innerHTML = "";

    var tag = document.createElement("span");
    tag.className = "tag tag-" + item.category;
    tag.textContent = window.ganaaData.categoryNames[item.category];

    var time = document.createElement("time");
    time.setAttribute("datetime", item.date);
    time.textContent = window.ganaaData.formatDate(item.date);

    meta.appendChild(tag);
    meta.appendChild(time);

    document.getElementById("dialog-title").textContent = item.title;
    document.getElementById("dialog-body").textContent = item.body;

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  // ---------- Товчнууд ----------

  filterBox.addEventListener("click", function (e) {
    var button = e.target.closest(".filter");
    if (!button) return;

    // Сонгосон товчийг тодруулна
    Array.prototype.forEach.call(filterBox.children, function (b) {
      var isActive = b === button;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    category = button.getAttribute("data-cat");
    shown = PAGE_SIZE;
    draw();
  });

  searchInput.addEventListener("input", function () {
    shown = PAGE_SIZE;
    draw();
  });

  moreButton.addEventListener("click", function () {
    shown += PAGE_SIZE;
    draw();
  });

  document.getElementById("dialog-close").addEventListener("click", function () {
    dialog.close();
  });

  // Цонхны гадна талд дарвал хаана
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    if (lastButton) lastButton.focus();
  });

  // ---------- Эхлүүлэх ----------

  window.ganaaData.load({
    url: "data/medee.json",
    box: list,
    loadingText: "Мэдээг ачаалж байна...",
    emptyText: "Одоогоор мэдээ байхгүй байна.",
    isEmpty: function (data) {
      return data.length === 0;
    },
    render: function (data) {
      items = data.slice().sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      });
      draw();
    }
  });
})();
