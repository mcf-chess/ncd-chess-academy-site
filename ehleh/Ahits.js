// Ахицын тайлан (Ahits.html)
// data/ahits.json-оос сурагчийн сар бүрийн тоон үзүүлэлтийг уншиж,
// график, хэмжүүр, алдааны төрлийг харуулна.
// Анхаар: энэ нь жишээ өгөгдөл. Жинхэнэ нэвтрэлт, нууц үг энд байхгүй.

(function () {
  var stateBox = document.getElementById("report-state");
  var report = document.getElementById("report");
  if (!stateBox || !report || !window.ganaaData) return;

  var SVG = "http://www.w3.org/2000/svg";

  var data = null;      // JSON-оос ирсэн бүх өгөгдөл
  var student = null;   // Сонгосон сурагч
  var month = 2;        // Сонгосон сарын индекс (0, 1, 2)
  var metricId = "tactics";

  // ---------- Туслах функцүүд ----------

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function clear(node) {
    node.innerHTML = "";
  }

  function metricById(id) {
    return data.metrics.filter(function (m) { return m.id === id; })[0];
  }

  // Өөрчлөлтийг "▲ +8" эсвэл "▼ −0.8" хэлбэрээр бичнэ.
  // Сайн болсон бол "good", муу болсон бол "bad" ангилал буцаана.
  function describeChange(metric, from, to) {
    var diff = Math.round((to - from) * 10) / 10;
    var sign = diff > 0 ? "▲ +" : diff < 0 ? "▼ −" : "";
    var text = diff === 0 ? "Өөрчлөлтгүй" : sign + Math.abs(diff) + (metric.unit === "%" ? " пункт" : "");
    var good = metric.better === "up" ? diff > 0 : diff < 0;
    var kind = diff === 0 ? "flat" : good ? "good" : "bad";
    return { text: text, kind: kind };
  }

  function valueText(metric, value) {
    return value + (metric.unit === "%" ? "%" : "");
  }

  // ---------- График ----------

  function drawChart() {
    var metric = metricById(metricId);
    var values = student.series[metricId];
    var box = document.getElementById("r-chart");
    clear(box);

    var W = 600, H = 240, padX = 48, padTop = 24, padBottom = 40;
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var spread = (max - min) || 1;
    min -= spread * 0.3;
    max += spread * 0.3;

    function x(i) { return padX + i * ((W - padX * 2) / (values.length - 1)); }
    function y(v) { return padTop + (1 - (v - min) / (max - min)) * (H - padTop - padBottom); }

    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "chart-svg");
    svg.setAttribute("focusable", "false");

    // Суурь шугам
    var base = document.createElementNS(SVG, "line");
    base.setAttribute("x1", padX - 16);
    base.setAttribute("x2", W - padX + 16);
    base.setAttribute("y1", H - padBottom);
    base.setAttribute("y2", H - padBottom);
    base.setAttribute("class", "chart-base");
    svg.appendChild(base);

    // Шугам
    var points = values.map(function (v, i) { return x(i) + "," + y(v); }).join(" ");
    var line = document.createElementNS(SVG, "polyline");
    line.setAttribute("points", points);
    line.setAttribute("class", "chart-line");
    svg.appendChild(line);

    // Цэг, утга, сарын нэр
    values.forEach(function (v, i) {
      var dot = document.createElementNS(SVG, "circle");
      dot.setAttribute("cx", x(i));
      dot.setAttribute("cy", y(v));
      dot.setAttribute("r", i === month ? 8 : 5);
      dot.setAttribute("class", "chart-dot" + (i === month ? " is-current" : ""));
      svg.appendChild(dot);

      var label = document.createElementNS(SVG, "text");
      label.setAttribute("x", x(i));
      label.setAttribute("y", y(v) - 16);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "chart-label");
      label.textContent = valueText(metric, v);
      svg.appendChild(label);

      var name = document.createElementNS(SVG, "text");
      name.setAttribute("x", x(i));
      name.setAttribute("y", H - 12);
      name.setAttribute("text-anchor", "middle");
      name.setAttribute("class", "chart-month");
      name.textContent = data.months[i];
      svg.appendChild(name);
    });

    box.appendChild(svg);

    // Том тоо ба сүүлийн өөрчлөлт
    var last = values.length - 1;
    var change = describeChange(metric, values[0], values[last]);
    document.getElementById("r-big").textContent = valueText(metric, values[last]);
    var delta = document.getElementById("r-delta");
    delta.textContent = change.text + " · 3 сарын дотор";
    delta.className = "chart-delta delta-" + change.kind;
  }

  // ---------- Хэмжүүрийн жижиг картууд ----------

  function drawTiles() {
    var box = document.getElementById("r-tiles");
    clear(box);

    data.metrics.forEach(function (metric, i) {
      var values = student.series[metric.id];
      var now = values[month];
      var before = month > 0 ? values[month - 1] : now;
      var change = describeChange(metric, before, now);

      var tile = el("div", "box tile enter");
      tile.style.setProperty("--i", i);
      tile.appendChild(el("p", "tile-name", metric.name));
      tile.appendChild(el("p", "tile-value", valueText(metric, now)));
      tile.appendChild(el("p", "tile-change delta-" + change.kind, month > 0 ? change.text : "Эхний сар"));
      box.appendChild(tile);
    });
  }

  // ---------- Алдааны төрөл ----------

  function drawErrors() {
    var box = document.getElementById("r-errors");
    clear(box);
    document.getElementById("r-err-month").textContent = data.months[month] + " сарын алдааны тоо";

    var biggest = 1;
    student.errorTypes.forEach(function (t) {
      biggest = Math.max(biggest, t.counts[month]);
    });

    student.errorTypes.forEach(function (t, i) {
      var row = el("div", "err-row");
      var now = t.counts[month];
      var before = month > 0 ? t.counts[month - 1] : null;

      var head = el("p", "err-head");
      head.appendChild(el("span", "", t.name));
      var number = el("b", "", String(now));
      head.appendChild(number);
      row.appendChild(head);

      var bar = el("div", "bar");
      var fill = el("span", "bar-fill");
      bar.appendChild(fill);
      row.appendChild(bar);

      if (before !== null && before !== now) {
        var down = now < before;
        row.appendChild(el("p", "err-change " + (down ? "delta-good" : "delta-bad"),
          (down ? "▼ " : "▲ ") + Math.abs(now - before) + " (өмнөх сар " + before + ")"));
      }

      box.appendChild(row);

      // Мөр гарч ирсний дараа өргөнийг нь тавьж, хөдөлгөөнтэй харуулна
      setTimeout(function () {
        fill.style.width = Math.round((now / biggest) * 100) + "%";
      }, 60 + i * 80);
    });
  }

  // ---------- Бодох хугацаа ----------

  function drawThink() {
    var box = document.getElementById("r-think");
    clear(box);
    var think = student.think;

    var pair = el("div", "think-pair");
    var a = el("div", "think-item");
    a.appendChild(el("p", "tile-value", think.correct + " сек"));
    a.appendChild(el("p", "tile-name", "Зөв хариултад дундаж"));
    var b = el("div", "think-item");
    b.appendChild(el("p", "tile-value", think.wrong + " сек"));
    b.appendChild(el("p", "tile-name", "Буруу хариултад дундаж"));
    pair.appendChild(a);
    pair.appendChild(b);
    box.appendChild(pair);

    var quick = think.quickWrong[month];
    box.appendChild(el("p", "think-note",
      "Буруу хариултын " + quick + "% нь 10 секундээс богино хугацаанд өгөгдсөн. " +
      "Бага байх тусам сурагч сайн бодож байна гэсэн үг."));
  }

  // ---------- Зорилго ----------

  function drawGoal() {
    var goal = student.goal;
    var current = student.series[goal.metric][month];
    var percent = Math.min(100, Math.round((current / goal.target) * 100));

    document.getElementById("r-goal").textContent = goal.text;
    document.getElementById("r-goal-text").textContent =
      "Одоо " + current + "%, зорилго " + goal.target + "%. Зорилгын " + percent + "% биелсэн.";

    var bar = document.getElementById("r-goal-bar");
    bar.setAttribute("aria-valuenow", String(percent));
    bar.setAttribute("aria-label", "Зорилгын биелэлт");
    setTimeout(function () {
      document.getElementById("r-goal-fill").style.width = percent + "%";
    }, 80);
  }

  // ---------- Сар, үзүүлэлт сонгох товчнууд ----------

  function makeButton(label, active, onClick) {
    var button = el("button", "filter" + (active ? " active" : ""), label);
    button.type = "button";
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.addEventListener("click", onClick);
    return button;
  }

  function drawMonthButtons() {
    var box = document.getElementById("r-months");
    clear(box);
    data.months.forEach(function (name, i) {
      box.appendChild(makeButton(name, i === month, function () {
        month = i;
        drawAll();
      }));
    });
  }

  function drawMetricButtons() {
    var box = document.getElementById("r-metrics");
    clear(box);
    data.metrics.forEach(function (m) {
      box.appendChild(makeButton(m.name, m.id === metricId, function () {
        metricId = m.id;
        drawAll();
      }));
    });
  }

  function drawAll() {
    document.getElementById("r-name").textContent = student.name;
    document.getElementById("r-level").textContent = student.level + " · Тайланг зөвхөн энэ сурагчийн тоогоор гаргасан, бусадтай харьцуулаагүй.";
    document.getElementById("r-note").textContent = data.note;
    drawMonthButtons();
    drawMetricButtons();
    drawChart();
    drawTiles();
    drawErrors();
    drawThink();
    drawGoal();
  }

  // ---------- Код хайх маягт ----------

  function findStudent(code) {
    var wanted = code.trim().toUpperCase();
    return data.students.filter(function (s) { return s.code === wanted; })[0] || null;
  }

  function bindForm() {
    var form = document.getElementById("lookup");
    var input = document.getElementById("code");
    var help = document.getElementById("lookup-help");

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (input.value.trim() === "") {
        help.textContent = "Сурагчийн кодыг оруулна уу.";
        help.classList.add("is-error");
        input.focus();
        return;
      }

      var found = findStudent(input.value);
      if (!found) {
        help.textContent = "Ийм код олдсонгүй. Жишээ код: A-001 эсвэл B-002.";
        help.classList.add("is-error");
        report.hidden = true;
        return;
      }

      help.textContent = "Жишээ код: A-001 эсвэл B-002.";
      help.classList.remove("is-error");
      student = found;
      month = data.months.length - 1;
      report.hidden = false;
      drawAll();
    });
  }

  // ---------- Эхлэх ----------

  window.ganaaData.load({
    url: "data/ahits.json",
    box: stateBox,
    content: null,
    isEmpty: function (d) { return !d || !d.students || d.students.length === 0; },
    emptyText: "Одоохондоо тайлан алга байна.",
    render: function (d) {
      data = d;
      student = d.students[0];   // Анх орход жишээ тайлан харуулна
      month = d.months.length - 1;
      report.hidden = false;
      bindForm();
      drawAll();
    }
  });
})();
