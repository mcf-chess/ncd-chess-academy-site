/* Бие даалт 2: "Шатрын үнэ цэн" хуудас
   JavaScript үйлдэл: үнэт зүйлийг сонгож дэлгэрэнгүйг харах (таб).
   JS ажиллахгүй бол бүх үнэт зүйл дараалж харагдана. */
(function () {
  "use strict";
  const box = document.getElementById("value-picker");
  if (!box) return;
  const items = Array.prototype.slice.call(box.querySelectorAll(".value-item"));
  if (items.length === 0) return;

  const list = document.createElement("div");
  list.className = "value-picker__tabs";
  list.setAttribute("role", "tablist");
  list.setAttribute("aria-orientation", "vertical");
  list.setAttribute("aria-label", "Үнэт зүйлс");

  const wrap = document.createElement("div");
  wrap.className = "value-picker__panels";
  items.forEach(function (it) { wrap.appendChild(it); });
  box.append(list, wrap);
  box.classList.add("js");

  const tabs = items.map(function (it, i) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "value-tab";
    b.id = "vt-" + it.id;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", it.id);
    const n = document.createElement("span");
    n.className = "value-tab__num";
    n.textContent = it.dataset.num;
    const t = document.createElement("span");
    t.textContent = it.dataset.title;
    b.append(n, t);
    it.setAttribute("role", "tabpanel");
    it.setAttribute("aria-labelledby", b.id);

    b.addEventListener("click", function () { show(i, false); });
    b.addEventListener("keydown", function (e) {
      let k = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") k = (i + 1) % items.length;
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") k = (i - 1 + items.length) % items.length;
      if (e.key === "Home") k = 0;
      if (e.key === "End") k = items.length - 1;
      if (k !== null) {
        e.preventDefault();
        show(k, true);
      }
    });
    list.appendChild(b);
    return b;
  });

  function show(i, focus) {
    items.forEach(function (it, k) {
      const on = k === i;
      it.hidden = !on;
      tabs[k].setAttribute("aria-selected", String(on));
      tabs[k].tabIndex = on ? 0 : -1;
      if (on) {
        it.classList.remove("is-shown");
        void it.offsetWidth;            // animation-ыг дахин эхлүүлнэ
        it.classList.add("is-shown");
      }
    });
    if (focus) tabs[i].focus();
  }

  show(0, false);
})();
