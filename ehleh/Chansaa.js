// Чансааны 3 хуудас (Zorilgo, Gadaad, Dotood)
// Бүгд data/chansaa.json-оос рейтингийн шалгуурыг уншина.

(function () {
  var stateBox = document.getElementById("chansaa-state");
  if (!stateBox || !window.ganaaData) return;

  var gender = "men";  // Сонгосон хүйс: men эсвэл women

  // ---------- Жижиг туслах функцүүд ----------

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Хүйсээр нь рейтингийн босгыг авна (null байж болно)
  function limitOf(item) {
    return item[gender];
  }

  function setNormText(data) {
    var norm = document.getElementById("norm-text");
    if (norm && data.norm) norm.textContent = data.norm;
  }

  // Эрэгтэй / Эмэгтэй товчнууд
  function bindGender(redraw) {
    var box = document.getElementById("gender");
    if (!box) return;

    box.addEventListener("click", function (e) {
      var button = e.target.closest("button[data-gender]");
      if (!button) return;

      gender = button.getAttribute("data-gender");
      Array.prototype.forEach.call(box.querySelectorAll("button"), function (b) {
        var on = b === button;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      redraw();
    });
  }

  // ---------- 1. Бидний зорилго ----------

  function showGoals(data) {
    var d = data.dotood.levels.filter(function (l) { return l.men !== null; });
    var g = data.gadaad.titles;

    document.getElementById("range-dotood").textContent =
      "Эрэгтэй " + d[0].men + " – " + d[d.length - 1].men;
    document.getElementById("range-gadaad").textContent =
      "Эрэгтэй " + g[0].men + " – " + g[g.length - 1].men;
    setNormText(data);
  }

  // ---------- 2. Гадаад чансаа ----------

  function drawStairs(data) {
    var list = document.getElementById("stairs");
    list.innerHTML = "";

    data.gadaad.titles.forEach(function (t, i) {
      var step = el("li", "stair enter");
      step.style.setProperty("--i", i);
      step.style.setProperty("--h", i);

      step.appendChild(el("span", "stair-no", String(i + 1)));
      step.appendChild(el("h3", "", t.name));
      step.appendChild(el("p", "stair-rating", String(limitOf(t))));
      step.appendChild(el("p", "stair-label", "олон улсын рейтинг"));
      list.appendChild(step);
    });
  }

  function showGadaad(data) {
    document.getElementById("medal-text").textContent = data.gadaad.medal;
    setNormText(data);
    drawStairs(data);
    bindGender(function () { drawStairs(data); });
  }

  // ---------- 3. Дотоод чансаа ----------

  var myRating = null;  // Хэрэглэгчийн оруулсан рейтинг (хоосон бол null)

  // Рейтинг хүрсэн хамгийн өндөр шатны индекс (-1 бол хүрээгүй)
  function currentIndex(levels) {
    var found = -1;
    levels.forEach(function (l, i) {
      var limit = limitOf(l);
      if (limit !== null && myRating !== null && myRating >= limit) found = i;
    });
    return found;
  }

  // Рейтингийн үр дүнгийн мөр
  function writeResult(levels) {
    var out = document.getElementById("rating-result");

    if (myRating === null) {
      out.textContent = "Рейтингээ оруулбал таны зэрэг, дараагийн зорилго гарна.";
      return;
    }

    var now = currentIndex(levels);
    var next = null;
    levels.forEach(function (l, i) {
      if (next === null && i > now && limitOf(l) !== null) next = l;
    });

    var text = now === -1
      ? "Та одоохондоо зэрэгт хүрээгүй байна. "
      : "Таны зэрэг: " + levels[now].name + ". ";

    if (next) {
      text += "Дараагийн зорилго: " + next.name + ", " + (limitOf(next) - myRating) + " оноо дутуу.";
    } else {
      text += "Та хамгийн дээд шатанд хүрсэн байна!";
    }
    out.textContent = text;
  }

  function drawLadder(data) {
    var levels = data.dotood.levels;
    var list = document.getElementById("ladder");
    var now = currentIndex(levels);
    list.innerHTML = "";

    // Дээд шатнаас эхэлж харуулна (шат дээш өгсөх мэт)
    levels.map(function (l, i) { return { l: l, i: i }; }).reverse().forEach(function (pair, order) {
      var l = pair.l;
      var row = el("li", "rung enter" + (l.type === "tsol" ? " is-title" : ""));
      row.style.setProperty("--i", Math.min(order, 8));

      if (pair.i < now) row.classList.add("is-done");
      if (pair.i === now) {
        row.classList.add("is-current");
        row.setAttribute("aria-current", "step");
      }

      row.appendChild(el("span", "rung-name", l.name));

      var limit = limitOf(l);
      var detail = limit === null ? l.text : "Рейтинг " + limit + "-аас дээш";
      row.appendChild(el("span", "rung-limit", detail));

      if (pair.i === now) row.appendChild(el("span", "rung-badge", "Та энд байна"));
      list.appendChild(row);
    });

    writeResult(levels);
  }

  function showDotood(data) {
    document.getElementById("tour-text").textContent = data.dotood.tournament;
    setNormText(data);
    drawLadder(data);

    bindGender(function () { drawLadder(data); });

    document.getElementById("my-rating").addEventListener("input", function (e) {
      var value = e.target.value.trim();
      myRating = value === "" || isNaN(Number(value)) ? null : Number(value);
      drawLadder(data);
    });
  }

  // ---------- Хуудас бүрийг таних ----------

  var page = document.getElementById("goal-area") ? "goal"
           : document.getElementById("gadaad-area") ? "gadaad"
           : "dotood";

  var content = document.getElementById(page === "goal" ? "goal-area" : page + "-area");

  window.ganaaData.load({
    url: "data/chansaa.json",
    box: stateBox,
    content: content,
    isEmpty: function (data) { return !data || !data.dotood || !data.gadaad; },
    emptyText: "Чансааны мэдээлэл одоохондоо алга байна.",
    render: function (data) {
      if (page === "goal") showGoals(data);
      else if (page === "gadaad") showGadaad(data);
      else showDotood(data);
    }
  });
})();
