
const form = document.getElementById("reg-form");
const btn = form.querySelector(".reg-btn");
const msg = document.getElementById("reg-msg");
const levelSelect = document.getElementById("level");

function errText(e) {
  if (e instanceof TypeError) return "Сүлжээний алдаа, сервертэй холбогдож чадсангүй";
  if (e instanceof SyntaxError) return "Серверээс буруу хариу ирлээ";
  return e.message;
}

function setState(box, type, text) {
  const icons = { loading: "♞︎", empty: "♟︎", error: "⚠︎" };
  const wrap = document.createElement("div");
  wrap.className = "reg-state " + type;

  const icon = document.createElement("span");
  icon.className = type === "loading" ? "reg-loader" : "icon";
  icon.textContent = icons[type];

  const p = document.createElement("span");
  p.textContent = text;

  wrap.append(icon, p);
  box.replaceChildren(wrap);
}

// Маягтын доорх мессеж
function showMsg(text, type) {
  msg.hidden = false;
  msg.className = "reg-msg " + type;
  msg.textContent = text;
}

// "2027-01-13" (ISO) → "2027.01.13"
function ognoo(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`;
}

// ---------- 1. GET HTML ----------
async function loadNuhtsul() {
  const box = document.getElementById("html-box");
  setState(box, "loading", "Нөхцөлийг ачаалж байна...");
  try {
    const res = await fetch("data/nuhtsul.html");
    if (!res.ok) throw new Error("HTTP " + res.status);
    const html = await res.text();
    if (!html.trim()) return setState(box, "empty", "Нөхцөл одоогоор алга.");
    box.innerHTML = html; // зөвхөн өөрийн хянадаг файл
  } catch (e) {
    setState(box, "error", "Нөхцөлийг ачаалж чадсангүй: " + errText(e));
  }
}

// ---------- 2. GET JSON ----------
async function loadHicheel() {
  const box = document.getElementById("json-box");
  setState(box, "loading", "Хичээлүүдийг ачаалж байна...");
  try {
    const res = await fetch("data/hicheel.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (data.length === 0) return setState(box, "empty", "Одоогоор эхлэх хичээл алга.");

    const labels = ["Хичээл", "Түвшин", "Төлбөр", "Эхлэх огноо", "Суудал", ""];
    const table = document.createElement("table");
    table.className = "reg-table";
    table.innerHTML = "<thead><tr>" + labels.map(l => `<th>${l}</th>`).join("") + "</tr></thead>";
    const tbody = document.createElement("tbody");

    data.forEach((h, i) => {
      const tr = document.createElement("tr");
      tr.style.animationDelay = i * 0.08 + "s";

      const cells = [
        h.ner,                               // string
        h.turvshin,                          // string (ангилал)
        h.une.toLocaleString("mn-MN") + "₮", // number
        ognoo(h.ehlehOgnoo)                  // ISO огноо
      ];
      cells.forEach((text, j) => {
        const td = document.createElement("td");
        td.textContent = text;
        td.dataset.label = labels[j];
        tr.append(td);
      });

      // boolean → ойлгомжтой үг
      const badgeTd = document.createElement("td");
      badgeTd.dataset.label = labels[4];
      const badge = document.createElement("span");
      badge.className = "reg-badge " + (h.bairtai ? "yes" : "no");
      badge.textContent = h.bairtai ? "Сул байртай" : "Дүүрсэн";
      badgeTd.append(badge);

      // Сонгох товч: маягтын түвшинг бөглөөд дээш гүйлгэнэ
      const pickTd = document.createElement("td");
      const pick = document.createElement("button");
      pick.type = "button";
      pick.className = "reg-pick";
      pick.textContent = h.bairtai ? "Сонгох" : "Дүүрсэн";
      pick.disabled = !h.bairtai;
      pick.addEventListener("click", () => chooseLevel(h.level));
      pickTd.append(pick);

      tr.append(badgeTd, pickTd);
      tbody.append(tr);
    });

    table.append(tbody);
    box.replaceChildren(table);
  } catch (e) {
    setState(box, "error", "Хичээлийн мэдээлэл ачаалж чадсангүй: " + errText(e));
  }
}

// Түвшинг сонгоод маягт руу аваачих
function chooseLevel(level) {
  levelSelect.value = level;
  levelSelect.classList.remove("flash");
  void levelSelect.offsetWidth; // animation-ыг дахин эхлүүлэх
  levelSelect.classList.add("flash");
  levelSelect.scrollIntoView({ behavior: "smooth", block: "center" });
  levelSelect.focus({ preventScroll: true });
}

// ---------- 3. POST ----------
form.addEventListener("submit", async e => {
  e.preventDefault();
  btn.disabled = true;
  btn.textContent = "Илгээж байна...";
  showMsg("Мэдээллийг сервер рүү илгээж байна...", "loading");

  try {
    const res = await fetch(form.action, { method: "POST", body: new FormData(form) });
    const data = JSON.parse(await res.text());
    const ok = res.ok && (data.success === true || data.status === "success");
    if (!ok) throw new Error(data.message || "HTTP " + res.status);

    // Сервер хадгалсны дараа л амжилтын хуудас руу шилжинэ
    try { sessionStorage.setItem("burtgesen", form.child_name.value); } catch {}
    showMsg("Амжилттай бүртгэгдлээ!", "success");
    setTimeout(() => location.href = "../burtgel-amjilttai/index.html", 700);
  } catch (err) {
    showMsg(errText(err) + ". Бүртгэл хадгалагдаагүй.", "error");
    btn.disabled = false;
    btn.textContent = "Бүртгүүлэх →";
  }
});


form.addEventListener("focusin", e => {
  let el = e.target.closest(".reg-row, .reg-field, .reg-check");
  let group = null;
  while (el && !group) {
    el = el.previousElementSibling || el.parentElement;
    if (el && el.classList.contains("reg-group")) group = el;
    if (el === form) break;
  }
  form.querySelectorAll(".reg-group").forEach(g => g.classList.toggle("is-active", g === group));
});

const fromUrl = new URLSearchParams(location.search).get("level");
if (fromUrl) levelSelect.value = fromUrl;

loadNuhtsul();
loadHicheel();
