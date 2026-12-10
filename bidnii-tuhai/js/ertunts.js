/* Бие даалт 2: "Шатрын ертөнц" хуудас
   JavaScript үйлдэл: ширхэг сонгоход самбар дээр боломжит нүүдлийг тооцоолж харуулна
   AJAX ба JSON: data/pieces.json (fetch GET), 4 төлөв */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const FILES = "abcdefgh";

  let pieces = [];
  let boardBuilt = false;
  let selectedId = null;

  function setStatus(type, msg) {
    const el = $("piece-status");
    el.className = "status status--" + type;
    el.textContent = msg;
  }
  function clearStatus() {
    const el = $("piece-status");
    el.className = "";
    el.textContent = "";
  }

  /* 8x8 самбар: дээд талд 8-р эгнээ. Нүх бүр data-f (0..7), data-r (1..8) */
  function buildBoard() {
    const board = $("piece-board");
    board.replaceChildren();
    for (let r = 8; r >= 1; r--) {
      for (let f = 0; f < 8; f++) {
        const sq = document.createElement("div");
        sq.className = "sq " + ((f + r) % 2 === 0 ? "sq--dark" : "sq--light");
        sq.dataset.f = f;
        sq.dataset.r = r;
        board.appendChild(sq);
      }
    }
    boardBuilt = true;
  }

  function squareEl(f, r) {
    return $("piece-board").querySelector('.sq[data-f="' + f + '"][data-r="' + r + '"]');
  }
  function inside(f, r) {
    return f >= 0 && f < 8 && r >= 1 && r <= 8;
  }
  function parse(sq) {
    return { f: FILES.indexOf(sq[0]), r: Number(sq[1]) };
  }

  /* Ширхгийн боломжит нүүдэл. Самбар дээр өөр ширхэг байхгүй гэж үзнэ */
  function computeMoves(p) {
    const s = parse(p.start);
    const moves = [];
    const captures = [];
    if (p.kind === "pawn") {
      if (inside(s.f, s.r + 1)) moves.push([s.f, s.r + 1]);
      if (s.r === 2 && inside(s.f, s.r + 2)) moves.push([s.f, s.r + 2]);
      (p.captures || []).forEach((d) => {
        const f = s.f + d[0], r = s.r + d[1];
        if (inside(f, r)) captures.push([f, r]);
      });
      return { moves: moves, captures: captures };
    }
    p.dirs.forEach((d) => {
      let f = s.f + d[0], r = s.r + d[1];
      while (inside(f, r)) {
        moves.push([f, r]);
        if (p.kind === "step") break;
        f += d[0];
        r += d[1];
      }
    });
    return { moves: moves, captures: captures };
  }

  function showPiece(p) {
    if (!boardBuilt) buildBoard();
    $("piece-board").querySelectorAll(".mark, .piece").forEach((n) => n.remove());

    const s = parse(p.start);
    const from = squareEl(s.f, s.r);
    const piece = document.createElement("span");
    piece.className = "piece";
    piece.textContent = p.symbol;
    piece.setAttribute("aria-hidden", "true");
    from.appendChild(piece);

    const res = computeMoves(p);
    let i = 0;
    res.moves.forEach((m) => {
      const mark = document.createElement("span");
      mark.className = "mark";
      mark.style.setProperty("--i", i++);
      squareEl(m[0], m[1]).appendChild(mark);
    });
    res.captures.forEach((m) => {
      const mark = document.createElement("span");
      mark.className = "mark mark--cap";
      mark.style.setProperty("--i", i++);
      squareEl(m[0], m[1]).appendChild(mark);
    });

    $("piece-board").setAttribute("aria-label",
      p.name + " " + p.start + " нүхэнд, " + (res.moves.length + res.captures.length) + " боломжит нүүдэлтэй");

    const info = $("piece-info");
    info.replaceChildren();
    const h = document.createElement("h3");
    h.textContent = p.symbol + " " + p.name;
    const d = document.createElement("p");
    d.textContent = p.description;
    const c = document.createElement("p");
    c.className = "piece-info__count";
    c.textContent = p.kind === "pawn"
      ? "Урагш нүүх: " + res.moves.length + ", идэх: " + res.captures.length
      : "Боломжит нүүдэл: " + (res.moves.length + res.captures.length);
    const n = document.createElement("p");
    n.className = "piece-info__note";
    n.textContent = "Ширхгийг " + p.start + " нүхэнд, самбар хоосон гэж үзэв.";
    info.append(h, d, c, n);
  }

  function select(id) {
    const p = pieces.find((x) => x.id === id);
    if (!p) return;
    selectedId = id;
    $("piece-buttons").querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.id === id));
    });
    showPiece(p);
  }

  function buildButtons() {
    const wrap = $("piece-buttons");
    wrap.replaceChildren();
    pieces.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "piece-btn";
      b.dataset.id = p.id;
      b.setAttribute("aria-pressed", "false");
      const sym = document.createElement("span");
      sym.className = "piece-btn__sym";
      sym.setAttribute("aria-hidden", "true");
      sym.textContent = p.symbol;
      const name = document.createElement("span");
      name.textContent = p.name;
      b.append(sym, name);
      b.addEventListener("click", () => select(p.id));
      wrap.appendChild(b);
    });
  }

  async function load() {
    setStatus("loading", "Ширхгийн мэдээллийг ачаалж байна...");
    try {
      const res = await fetch("data/pieces.json");
      if (!res.ok) throw new Error("HTTP алдаа: " + res.status);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setStatus("empty", "Ширхгийн мэдээлэл одоогоор алга.");
        return;
      }
      pieces = data;
      buildButtons();
      $("piece-layout").hidden = false;
      clearStatus();
      select(pieces[0].id);
    } catch (e) {
      setStatus("error", e instanceof TypeError
        ? "Сүлжээний алдаа: сервертэй холбогдож чадсангүй."
        : e.message);
    }
  }

  load();
})();
