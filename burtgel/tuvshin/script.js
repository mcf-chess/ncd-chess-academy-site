const box = document.getElementById("levels");

function setState(type, text) {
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

async function loadLevels() {
  setState("loading", "Хөтөлбөрийг ачаалж байна...");
  try {
    const res = await fetch("turvshin.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (data.length === 0) return setState("empty", "Одоогоор хөтөлбөр нэмэгдээгүй байна.");

    box.replaceChildren(...data.map((t, i) => {
      const card = document.createElement("article");
      card.className = "level";
      card.dataset.icon = t.icon;
      card.style.animationDelay = i * 0.15 + "s";

      const icon = document.createElement("span");
      icon.className = "level-icon";
      icon.textContent = t.icon;

      const h3 = document.createElement("h3");
      h3.textContent = t.ner;

      const forWho = document.createElement("p");
      forWho.className = "for";
      forWho.textContent = t.hend;

      const time = document.createElement("span");
      time.className = "time";
      time.textContent = t.hugatsaa;

      const ul = document.createElement("ul");
      t.sedev.forEach(s => {
        const li = document.createElement("li");
        li.textContent = s;
        ul.append(li);
      });

      // Бүртгэлийн маягтад түвшинг урьдчилан сонгоно
      const a = document.createElement("a");
      a.className = "reg-btn";
      a.href = "../burtgel/index.html?level=" + encodeURIComponent(t.id);
      a.textContent = "Энэ түвшинд бүртгүүлэх";

      card.append(icon, h3, forWho, time, ul, a);
      return card;
    }));
  } catch (e) {
    const msg = e instanceof TypeError ? "сүлжээний алдаа" : e.message;
    setState("error", "Хөтөлбөрийг ачаалж чадсангүй: " + msg);
  }
}

loadLevels();
