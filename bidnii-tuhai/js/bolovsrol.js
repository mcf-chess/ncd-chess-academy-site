/* Бие даалт 2: "Шатрын боловсрол" хуудас
   JavaScript үйлдэл: таб солих (сумны товчоор ч), асуулт нээх/хаах (aria-expanded)
   AJAX ба JSON: data/education.json (fetch GET), 4 төлөв */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let steps = [];

  function setStatus(type, msg) {
    const el = $("edu-status");
    el.className = "status status--" + type;
    el.textContent = msg;
  }
  function clearStatus() {
    const el = $("edu-status");
    el.className = "";
    el.textContent = "";
  }

  /* ---------- Табууд ---------- */
  function showStep(i, focus) {
    const tabs = $("steps-tabs").querySelectorAll("[role=tab]");
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tabs[i].focus();

    const s = steps[i];
    const panel = $("steps-panel");
    panel.setAttribute("aria-labelledby", "tab-" + s.id);

    const num = document.createElement("span");
    num.className = "steps__num";
    num.textContent = "Алхам " + (i + 1) + " / " + steps.length;
    const h = document.createElement("h3");
    h.textContent = s.title;
    const p = document.createElement("p");
    p.textContent = s.summary;
    const sh = document.createElement("h4");
    sh.textContent = "Эзэмшдэг зүйлс";
    const ul = document.createElement("ul");
    (s.skills || []).forEach((k) => {
      const li = document.createElement("li");
      li.textContent = k;
      ul.appendChild(li);
    });
    const ph = document.createElement("h4");
    ph.textContent = "Дадлага";
    const pp = document.createElement("p");
    pp.textContent = s.practice;
    panel.replaceChildren(num, h, p, sh, ul, ph, pp);

    panel.classList.remove("is-changing");
    void panel.offsetWidth;                 // animation-ыг дахин эхлүүлнэ
    panel.classList.add("is-changing");
  }

  function buildSteps() {
    const tabs = $("steps-tabs");
    tabs.replaceChildren();
    steps.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "steps__tab";
      b.id = "tab-" + s.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "steps-panel");
      b.textContent = (i + 1) + ". " + s.label;
      b.addEventListener("click", () => showStep(i, false));
      b.addEventListener("keydown", (e) => {
        let k = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") k = (i + 1) % steps.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") k = (i - 1 + steps.length) % steps.length;
        if (e.key === "Home") k = 0;
        if (e.key === "End") k = steps.length - 1;
        if (k !== null) {
          e.preventDefault();
          showStep(k, true);
        }
      });
      tabs.appendChild(b);
    });
    $("steps").hidden = false;
    showStep(0, false);
  }

  /* ---------- Асуулт хариулт ---------- */
  function buildFaq(items) {
    const box = $("faq");
    box.replaceChildren();
    items.forEach((it, i) => {
      const item = document.createElement("div");
      item.className = "faq__item";

      const h = document.createElement("h3");
      h.className = "faq__heading";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "faq__q";
      btn.id = "faq-q-" + i;
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", "faq-a-" + i);
      const label = document.createElement("span");
      label.textContent = it.q;
      const icon = document.createElement("span");
      icon.className = "faq__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "+";
      btn.append(label, icon);
      h.appendChild(btn);

      const panel = document.createElement("div");
      panel.className = "faq__a";
      panel.id = "faq-a-" + i;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", btn.id);
      const inner = document.createElement("div");
      inner.className = "faq__a-inner";
      const p = document.createElement("p");
      p.textContent = it.a;
      inner.appendChild(p);
      panel.appendChild(inner);

      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        item.classList.toggle("is-open", !open);
        icon.textContent = open ? "+" : "−";
      });

      item.append(h, panel);
      box.appendChild(item);
    });
  }

  /* ---------- JSON GET ---------- */
  async function load() {
    setStatus("loading", "Мэдээллийг ачаалж байна...");
    try {
      const res = await fetch("data/education.json");
      if (!res.ok) throw new Error("HTTP алдаа: " + res.status);
      const data = await res.json();
      steps = Array.isArray(data.steps) ? data.steps : [];
      const faq = Array.isArray(data.faq) ? data.faq : [];
      if (steps.length === 0 && faq.length === 0) {
        setStatus("empty", "Сургалтын мэдээлэл одоогоор алга.");
        return;
      }
      if (steps.length) buildSteps();
      if (faq.length) buildFaq(faq);
      clearStatus();
    } catch (e) {
      setStatus("error", e instanceof TypeError
        ? "Сүлжээний алдаа: сервертэй холбогдож чадсангүй."
        : e.message);
    }
  }

  load();
})();
