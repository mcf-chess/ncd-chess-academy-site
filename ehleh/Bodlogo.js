// Шатрын бодлого (Bodlogo.html)
// Цагаан нэг нүүдлээр мат тавина. Бодлогуудыг data/puzzles.json-оос уншина.
//
// Самбарыг "pieces" объектод хадгална: { a1: "R", g8: "k", ... }
// Том үсэг = цагаан хөл, жижиг үсэг = хар хөл.

(function () {
  var boardBox = document.getElementById("puzzle-board");
  var area = document.getElementById("puzzle-area");
  var stateBox = document.getElementById("puzzle-state");
  if (!boardBox || !area || !window.ganaaData) return;

  // ---------- Тогтмол утгууд ----------

  var FILES = "abcdefgh";
  var STORE_KEY = "ncd-puzzles-solved";
  var GLYPHS = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var NAMES = { k: "хаан", q: "бэрс", r: "тэрэг", b: "тэмээ", n: "морь", p: "цэрэг" };
  var TURN_TEXT = "Цагаан нүүнэ. Нэг нүүдлээр мат тавина уу.";

  // ---------- Хуудасны элементүүд ----------

  var statusEl = document.getElementById("puzzle-status");
  var titleEl = document.getElementById("puzzle-title");
  var themeEl = document.getElementById("puzzle-theme");
  var scoreEl = document.getElementById("puzzle-score");
  var listEl = document.getElementById("puzzle-list");

  // ---------- Одоогийн төлөв ----------

  var puzzles = [];     // JSON-оос ирсэн бодлогууд
  var index = 0;        // Одоо харуулж буй бодлогын дугаар
  var pieces = {};      // Самбар дээрх хөлүүд
  var picked = null;    // Сонгосон хөлний нүд (жишээ нь "a1")
  var locked = false;   // Бодлого бодогдсон бол true
  var movedSquares = [];   // Сүүлийн нүүдлийн 2 нүд (ногооноор будна)
  var hintSquares = [];    // Санамжийн нүднүүд (алтан хүрээ)
  var squares = {};     // Нүдний товчнууд: squares["a1"]
  var squareNames = []; // Нүдний нэрс, зурах дарааллаар

  // ---------- Самбар үүсгэх ----------

  // 64 нүдийг дээрээс (8-р эгнээ) доош үүсгэнэ
  function buildBoard() {
    for (var rank = 8; rank >= 1; rank--) {
      for (var file = 0; file < 8; file++) {
        var name = FILES[file] + rank;
        var button = document.createElement("button");

        button.type = "button";
        button.className = "sq " + ((file + rank) % 2 === 1 ? "light" : "dark");
        button.setAttribute("data-sq", name);
        button.tabIndex = -1;

        boardBox.appendChild(button);
        squares[name] = button;
        squareNames.push(name);
      }
    }
    // Гараар явахад зөвхөн нэг нүд tab-аар сонгогдоно
    squares.a8.tabIndex = 0;
  }

  // ---------- Бодлого ачаалах ----------

  // "6k1/5ppp/8/..." гэсэн FEN бичвэрээс хөлүүдийг гаргана
  function readFen(fen) {
    var result = {};
    fen.split("/").forEach(function (row, rowIndex) {
      var file = 0;
      row.split("").forEach(function (ch) {
        if (/[1-8]/.test(ch)) {
          file += Number(ch);   // тоо = хоосон нүднүүд
        } else {
          result[FILES[file] + (8 - rowIndex)] = ch;
          file++;
        }
      });
    });
    return result;
  }

  function showPuzzle() {
    var puzzle = puzzles[index];

    pieces = readFen(puzzle.fen);
    picked = null;
    locked = false;
    movedSquares = [];
    hintSquares = [];

    themeEl.textContent = puzzle.theme;
    titleEl.textContent = "Бодлого " + (index + 1) + ": " + puzzle.title;
    say(TURN_TEXT);
    showScore();
    draw();
  }

  // ---------- Бодсон бодлогыг хөтөчид хадгалах ----------

  function getSolved() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveSolved(id) {
    var solved = getSolved();
    if (solved.indexOf(id) === -1) solved.push(id);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(solved));
    } catch (e) {
      // хадгалах боломжгүй бол алгасна
    }
  }

  // ---------- Дэлгэцэнд харуулах ----------

  function say(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "puzzle-status" + (kind ? " " + kind : "");

    // Мэдэгдэл бүр солигдохдоо жижиг хөдөлгөөнтэй гарна
    void statusEl.offsetWidth;
    statusEl.classList.add("flash");
  }

  // "Бодсон бодлого: 3 / 7" ба дугааруудын өнгийг шинэчилнэ
  function showScore() {
    var solved = getSolved();
    var count = puzzles.filter(function (p) {
      return solved.indexOf(p.id) !== -1;
    }).length;
    scoreEl.textContent = "Бодсон бодлого: " + count + " / " + puzzles.length;

    Array.prototype.forEach.call(listEl.children, function (item, i) {
      var isSolved = solved.indexOf(puzzles[i].id) !== -1;
      item.classList.toggle("done", isSolved);
      item.classList.toggle("now", i === index);
      item.setAttribute("aria-current", i === index ? "true" : "false");
      item.setAttribute("aria-label", "Бодлого " + (i + 1) + (isSolved ? ", бодсон" : ""));
    });
  }

  // Нүд бүрийн өнгө, хөл, тайлбарыг дахин зурна
  function draw() {
    squareNames.forEach(function (name) {
      var button = squares[name];
      var piece = pieces[name];

      var classes = "sq " + (button.classList.contains("light") ? "light" : "dark");
      if (name === picked) classes += " picked";
      if (hintSquares.indexOf(name) !== -1) classes += " hinted";
      if (movedSquares.indexOf(name) !== -1) classes += " moved";
      button.className = classes;

      var html = "";
      if (name[0] === "a") html += '<span class="coord">' + name[1] + "</span>";
      if (name[1] === "1") html += '<span class="coord coord-file">' + name[0] + "</span>";

      if (piece) {
        var side = isWhite(piece) ? "white" : "black";
        html += '<span class="piece ' + side + '">' + GLYPHS[piece.toLowerCase()] + "&#xFE0E;</span>";
        button.setAttribute("aria-label", name + ", " + (isWhite(piece) ? "цагаан " : "хар ") + NAMES[piece.toLowerCase()]);
      } else {
        button.setAttribute("aria-label", name + ", хоосон");
      }
      button.innerHTML = html;
    });
  }

  // ---------- Тоглоомын логик ----------

  function isWhite(piece) {
    return piece && piece === piece.toUpperCase();
  }

  // "g5f7" -> "морь g5 → f7"
  function describeMove(move) {
    var from = move.slice(0, 2);
    var to = move.slice(2);
    var piece = pieces[from] || "";
    return NAMES[piece.toLowerCase()] + " " + from + " → " + to;
  }

  // Эхний дарсан нүд: цагаан хөл сонгоно
  function pickPiece(name) {
    if (isWhite(pieces[name])) {
      picked = name;
      say("Одоо очих нүдээ дарна уу.");
    } else {
      say("Цагаан хөлөө сонгоно уу.");
    }
  }

  // Буруу нүүдэл хийвэл самбар сэгсэрнэ
  function shakeBoard() {
    boardBox.classList.remove("shake");
    void boardBox.offsetWidth;
    boardBox.classList.add("shake");
  }

  // Хоёр дахь дарсан нүд: нүүдэл хийж үзнэ
  function tryMove(to) {
    var move = picked + to;

    if (puzzles[index].mates.indexOf(move) === -1) {
      picked = null;
      say("Энэ нүүдэл мат биш. Дахин оролдоно уу.", "bad");
      shakeBoard();
      return;
    }

    var text = describeMove(move);
    pieces[to] = pieces[picked];
    delete pieces[picked];

    movedSquares = [picked, to];
    picked = null;
    locked = true;

    saveSolved(puzzles[index].id);
    showScore();
    say("Зөв! Мат боллоо: " + text, "good");
  }

  function onSquareClick(name) {
    hintSquares = [];

    if (picked === null) {
      pickPiece(name);
    } else if (name === picked) {
      // Дахин дарвал сонголтыг цуцлана
      picked = null;
      say(TURN_TEXT);
    } else if (isWhite(pieces[name])) {
      // Өөр цагаан хөл дарвал сонголтоо солино
      picked = name;
    } else {
      tryMove(name);
    }
    draw();
  }

  // ---------- Товчнууд ----------

  boardBox.addEventListener("click", function (e) {
    var button = e.target.closest(".sq");
    if (!button || locked) return;
    onSquareClick(button.getAttribute("data-sq"));
  });

  // Сумны товчоор самбар дээр шилжих
  boardBox.addEventListener("keydown", function (e) {
    var current = e.target.getAttribute && e.target.getAttribute("data-sq");
    if (!current) return;

    var file = FILES.indexOf(current[0]);
    var rank = Number(current[1]);

    if (e.key === "ArrowRight") file++;
    else if (e.key === "ArrowLeft") file--;
    else if (e.key === "ArrowUp") rank++;
    else if (e.key === "ArrowDown") rank--;
    else return;

    e.preventDefault();
    if (file < 0 || file > 7 || rank < 1 || rank > 8) return;

    squares[current].tabIndex = -1;
    var next = squares[FILES[file] + rank];
    next.tabIndex = 0;
    next.focus();
  });

  // Санамж: нүүх хөлийг тодруулна
  document.getElementById("puzzle-hint").addEventListener("click", function () {
    if (locked) return;
    hintSquares = [puzzles[index].mates[0].slice(0, 2)];
    picked = null;
    say("Санамж: тодруулсан хөлөөр нүүнэ.");
    draw();
  });

  // Хариу харах: хөл ба очих нүдийг тодруулна
  document.getElementById("puzzle-answer").addEventListener("click", function () {
    if (locked) return;
    var answer = puzzles[index].mates[0];
    hintSquares = [answer.slice(0, 2), answer.slice(2)];
    picked = null;
    say("Хариу: " + describeMove(answer) + " (мат).", "bad");
    draw();
  });

  document.getElementById("puzzle-next").addEventListener("click", function () {
    index = (index + 1) % puzzles.length;
    showPuzzle();
  });

  // Дугаартай товчоор бодлого сонгох
  listEl.addEventListener("click", function (e) {
    var item = e.target.closest("button");
    if (!item) return;
    index = Number(item.getAttribute("data-i"));
    showPuzzle();
  });

  // ---------- Эхлүүлэх ----------

  function makePickButtons() {
    listEl.innerHTML = "";
    puzzles.forEach(function (p, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "pick";
      button.setAttribute("data-i", i);
      button.textContent = i + 1;
      listEl.appendChild(button);
    });
  }

  // Өдөр бүр өөр бодлого гаргахын тулд Улаанбаатарын өдрийн дугаарыг ашиглана (UTC+8)
  function todaysIndex() {
    var dayNumber = Math.floor((Date.now() + 8 * 3600 * 1000) / 86400000);
    return dayNumber % puzzles.length;
  }

  buildBoard();

  window.ganaaData.load({
    url: "data/puzzles.json",
    box: stateBox,
    content: area,
    loadingText: "Бодлогуудыг ачаалж байна...",
    emptyText: "Одоогоор бодлого байхгүй байна.",
    isEmpty: function (data) {
      return data.length === 0;
    },
    render: function (data) {
      puzzles = data;
      index = todaysIndex();
      makePickButtons();
      showPuzzle();
    }
  });
})();
