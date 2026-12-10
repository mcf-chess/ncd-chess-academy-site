/* Бие даалт 2: "Амжилтын эзэд" хуудас
   JavaScript үйлдэл: шүүлтүүр, эрэмбэлэх, хүснэгт/карт сэлгэх, хураангуй тооцоолох,
   олон улсын ба улсын тэмцээнийг тусад нь бүлэглэж харуулах
   AJAX ба JSON: fetch GET (HTML хэсэг + data/achievements.json), 4 төлөв */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  let allRows = [];
  let view = "table";           // "table" эсвэл "cards"
  let sortKey = "date";
  let sortDir = -1;             // 1 = өсөхөөр, -1 = буурахаар

  const COLUMNS = [
    { key: "id", label: "№" },
    { key: "name", label: "Тэмцээн" },
    { key: "student", label: "Суралцагч" },
    { key: "category", label: "Ангилал" },
    { key: "place", label: "Байр" },
    { key: "date", label: "Огноо" },
    { key: "participants", label: "Оролцогч" }
  ];

  /* ---------- Төлөв ---------- */
  function setStatus(type, msg) {
    const el = $("result-status");
    el.className = "status status--" + type;
    el.textContent = msg;
  }
  function clearStatus() {
    const el = $("result-status");
    el.className = "";
    el.textContent = "";
  }
  function announce(msg) {
    $("result-announce").textContent = msg;
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "Огноо буруу";
    const pad = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function cellsOf(r) {
    return [
      String(r.id),
      r.name,
      r.student,
      r.category,
      r.place + "-р байр",
      formatDate(r.date),
      r.participants + " оролцогч"
    ];
  }

  /* ---------- HTML хэсэг (AJAX) ---------- */
  async function loadFragment() {
    try {
      const res = await fetch("fragments/achievements-info.html");
      if (!res.ok) throw new Error("HTTP алдаа: " + res.status);
      $("result-info").innerHTML = await res.text();   // зөвхөн өөрийн fragment
    } catch (e) {
      $("result-info").textContent = "Тайлбар ачаалж чадсангүй: " + e.message;
    }
  }

  /* ---------- Эрэмбэ, шүүлт ---------- */
  function sortRows(rows) {
    return rows.slice().sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      if (typeof x === "number") return (x - y) * sortDir;
      if (typeof x === "boolean") return (Number(x) - Number(y)) * sortDir;
      return String(x).localeCompare(String(y), "mn") * sortDir;   // ISO огноо string-ээр зөв эрэмбэлэгдэнэ
    });
  }

  function filteredRows() {
    const cat = $("filter-category").value;
    const place = $("filter-place").value;
    const level = $("filter-level").value;
    return allRows.filter((r) =>
      (!cat || r.category === cat) &&
      (!place || String(r.place) === place) &&
      (!level || (level === "intl") === r.isInternational)
    );
  }

  /* ---------- Дүрслэл ---------- */
  function buildTable(rows) {
    const table = document.createElement("table");
    const headRow = table.createTHead().insertRow();
    COLUMNS.forEach((col) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.setAttribute("aria-sort",
        col.key === sortKey ? (sortDir === 1 ? "ascending" : "descending") : "none");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sort-btn";
      btn.textContent = col.label + (col.key === sortKey ? (sortDir === 1 ? " ▲" : " ▼") : "");
      btn.addEventListener("click", () => {
        sortDir = col.key === sortKey ? -sortDir : 1;
        sortKey = col.key;
        update();
      });
      th.appendChild(btn);
      headRow.appendChild(th);
    });
    const body = table.createTBody();
    rows.forEach((r) => {
      const tr = body.insertRow();
      cellsOf(r).forEach((text, i) => {
        const td = tr.insertCell();
        td.textContent = text;
        td.dataset.label = COLUMNS[i].label;   // жижиг дэлгэцэд баганын нэр харуулахад
      });
    });
    return table;
  }

  function buildCards(rows) {
    const list = document.createElement("ul");
    list.className = "result-cards";
    rows.forEach((r, i) => {
      const li = document.createElement("li");
      li.className = "result-card" + (r.place <= 3 ? " result-card--p" + r.place : "");
      li.style.setProperty("--i", i);

      const place = document.createElement("span");
      place.className = "result-card__place";
      place.textContent = r.place + "-р байр";

      const name = document.createElement("h3");
      name.textContent = r.name;

      const who = document.createElement("p");
      who.className = "result-card__who";
      who.textContent = r.student;

      const meta = document.createElement("p");
      meta.className = "result-card__meta";
      meta.textContent = r.category + " · " + (r.isInternational ? "Олон улсын" : "Улсын");

      const info = document.createElement("p");
      info.className = "result-card__info";
      info.textContent = formatDate(r.date) + " · " + r.participants + " оролцогч";

      li.append(place, name, who, meta, info);
      list.appendChild(li);
    });
    return list;
  }

  function update() {
    const rows = filteredRows();
    if (rows.length === 0) {
      $("result-view").replaceChildren();
      setStatus("empty", "Сонгосон нөхцөлд тохирох тэмцээн алга. Шүүлтүүрээ өөрчилнө үү.");
      announce("Тохирох тэмцээн алга.");
      return;
    }
    /* Олон улсын ба улсын тэмцээнийг тусад нь бүлэглэнэ */
    const groups = [
      { title: "Олон улсын тэмцээн", rows: rows.filter((r) => r.isInternational) },
      { title: "Улсын тэмцээн", rows: rows.filter((r) => !r.isInternational) }
    ].filter((g) => g.rows.length > 0);
    const nodes = groups.map((g) => {
      const sec = document.createElement("section");
      sec.className = "result-group";
      const h = document.createElement("h3");
      h.textContent = g.title + " (" + g.rows.length + ")";
      const sorted = sortRows(g.rows);
      sec.append(h, view === "cards" ? buildCards(sorted) : buildTable(sorted));
      return sec;
    });
    $("result-view").replaceChildren(...nodes);
    clearStatus();
    announce(rows.length + " тэмцээн харагдаж байна.");
    syncSortSelect();
  }

  /* ---------- Хураангуй: JSON-оос тооцоолно ---------- */
  function renderSummary(rows) {
    const medals = rows.filter((r) => r.place >= 1 && r.place <= 3);
    const counts = {
      "1": rows.filter((r) => r.place === 1).length,
      "2": rows.filter((r) => r.place === 2).length,
      "3": rows.filter((r) => r.place === 3).length,
      "intl": medals.filter((r) => r.isInternational).length
    };
    document.querySelectorAll("[data-medal]").forEach((el) => {
      window.AboutAnim.countUp(el, counts[el.dataset.medal]);
    });
  }

  /* ---------- Хяналт ---------- */
  function fillCategories(rows) {
    const sel = $("filter-category");
    sel.replaceChildren();
    const all = document.createElement("option");
    all.value = "";
    all.textContent = "Бүх ангилал";
    sel.appendChild(all);
    [...new Set(rows.map((r) => r.category))].forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      sel.appendChild(opt);
    });
  }

  function setView(next) {
    view = next;
    $("view-table").setAttribute("aria-pressed", String(view === "table"));
    $("view-cards").setAttribute("aria-pressed", String(view === "cards"));
    $("sort-field").hidden = view !== "cards";
    update();
  }

  function syncSortSelect() {
    const sel = $("sort-select");
    const v = sortKey + ":" + sortDir;
    if ([...sel.options].some((o) => o.value === v)) sel.value = v;
  }

  $("result-filters").addEventListener("submit", (e) => e.preventDefault());
  $("result-filters").addEventListener("reset", () => {
    /* reset нь select-ийг анхны утгад буцаасны дараа дүрслэлийг шинэчилнэ */
    sortKey = "date";
    sortDir = -1;
    setTimeout(update, 0);
  });
  $("filter-category").addEventListener("change", update);
  $("filter-place").addEventListener("change", update);
  $("filter-level").addEventListener("change", update);
  $("view-table").addEventListener("click", () => setView("table"));
  $("view-cards").addEventListener("click", () => setView("cards"));
  $("sort-select").addEventListener("change", (e) => {
    const parts = e.target.value.split(":");
    sortKey = parts[0];
    sortDir = Number(parts[1]);
    update();
  });

  /* ---------- JSON GET: ачаалж буй, амжилттай, хоосон, алдаа ---------- */
  async function loadResults() {
    setStatus("loading", "Ачаалж байна...");
    try {
      const res = await fetch("data/achievements.json");
      if (!res.ok) throw new Error("HTTP алдаа: " + res.status);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        $("result-view").replaceChildren();
        setStatus("empty", "Одоогоор тэмцээний бүртгэл алга.");
        return;
      }
      allRows = data;
      fillCategories(data);
      $("result-filters").hidden = false;
      renderSummary(data);
      update();
    } catch (e) {
      setStatus("error", e instanceof TypeError
        ? "Сүлжээний алдаа: сервертэй холбогдож чадсангүй."
        : e.message);
    }
  }

  loadFragment();
  loadResults();
})();
