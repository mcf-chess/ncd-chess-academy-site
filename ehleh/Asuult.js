// Түгээмэл асуулт (Asuult.html)
// data/asuult.json-оос асуулт, хариултыг уншиж, ангилал, хайлтаар шүүнэ.

(function () {
  var area = document.getElementById("faq-area");
  if (!area || !window.ganaaData) return;

  var categoryBox = document.getElementById("faq-cats");
  var searchInput = document.getElementById("faq-search");
  var countEl = document.getElementById("faq-count");

  var data = null;       // JSON-оос ирсэн { categories, items }
  var category = "all";  // Сонгосон ангилал

  // ---------- Шүүх ----------

  function findMatches() {
    var word = searchInput.value.trim().toLowerCase();

    return data.items.filter(function (item) {
      if (category !== "all" && item.category !== category) return false;
      if (word === "") return true;
      return (item.q + " " + item.a).toLowerCase().indexOf(word) !== -1;
    });
  }

  // ---------- Жагсаалт зурах ----------

  // Асуулт бүр нэг <details> (дарахад хариулт нээгдэнэ)
  function makeItem(item, i) {
    var details = document.createElement("details");
    details.className = "box enter";
    details.style.setProperty("--i", Math.min(i, 8));

    var question = document.createElement("summary");
    question.textContent = item.q;

    var answer = document.createElement("p");
    answer.textContent = item.a;

    details.appendChild(question);
    details.appendChild(answer);
    return details;
  }

  function draw() {
    var found = findMatches();
    area.innerHTML = "";

    if (found.length === 0) {
      window.ganaaData.showState(area, "empty", "Таны хайлтад тохирох асуулт олдсонгүй. Өөр түлхүүр үг оруулна уу.");
      countEl.textContent = "0 асуулт олдлоо";
      return;
    }

    var wrap = document.createElement("div");
    wrap.className = "faq-list";
    found.forEach(function (item, i) {
      wrap.appendChild(makeItem(item, i));
    });
    area.appendChild(wrap);

    countEl.textContent = found.length + " асуулт олдлоо";
  }

  // ---------- Ангиллын товчнууд ----------

  function makeCategoryButton(c) {
    var button = document.createElement("button");
    var isFirst = c.id === "all";

    button.type = "button";
    button.className = "filter" + (isFirst ? " active" : "");
    button.setAttribute("data-cat", c.id);
    button.setAttribute("aria-pressed", isFirst ? "true" : "false");
    button.textContent = c.name;
    return button;
  }

  function selectCategory(id) {
    category = id;

    Array.prototype.forEach.call(categoryBox.children, function (b) {
      var isActive = b.getAttribute("data-cat") === id;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    draw();
  }

  categoryBox.addEventListener("click", function (e) {
    var button = e.target.closest("button");
    if (button) selectCategory(button.getAttribute("data-cat"));
  });

  searchInput.addEventListener("input", draw);

  // ---------- Эхлүүлэх ----------

  window.ganaaData.load({
    url: "data/asuult.json",
    box: area,
    loadingText: "Асуултуудыг ачаалж байна...",
    emptyText: "Одоогоор асуулт байхгүй байна.",
    isEmpty: function (d) {
      return !d.items || d.items.length === 0;
    },
    render: function (d) {
      data = d;

      // "Бүгд" товчийг өөрсдөө эхэнд нь нэмнэ
      categoryBox.innerHTML = "";
      [{ id: "all", name: "Бүгд" }].concat(d.categories).forEach(function (c) {
        categoryBox.appendChild(makeCategoryButton(c));
      });

      draw();
    }
  });
})();
