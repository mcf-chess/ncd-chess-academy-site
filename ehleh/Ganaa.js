// Нүүр хуудас (Ganaa.html)
// 1. Hero хэсгийн үг солигдох   2. Тоон үзүүлэлт өсөх
// 3. Дараагийн хичээлийн цаг (schedule.json)   4. Сүүлийн мэдээ (medee.json)

(function () {
  // Хэрэглэгч хөдөлгөөн багасгахыг хүссэн эсэх
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- 1. Hero дахь үг солигдох ----------

  function startHeroWords() {
    var word = document.getElementById("hero-word");
    if (!word || calm) return;

    var words = ["хүүхдэд", "эхлэгчдэд", "залуучуудад", "тэмцээнд бэлдэж буй хүнд"];
    var current = 0;

    setInterval(function () {
      word.classList.add("fade");

      // 300мс-ийн дараа (бүдгэрсний дараа) үгийг солино
      setTimeout(function () {
        current = (current + 1) % words.length;
        word.textContent = words[current];
        word.classList.remove("fade");
      }, 300);
    }, 2600);
  }

  // ---------- 2. Тоо 0-ээс өсөх ----------

  // Нэг тоог 1.2 секундэд 0-ээс target хүртэл өсгөнө
  function countUp(el) {
    var target = Number(el.getAttribute("data-target"));
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var part = Math.min((now - start) / 1200, 1);
      el.textContent = Math.round(target * part) + suffix;
      if (part < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  function startCounters() {
    var numbers = document.querySelectorAll(".fact-num[data-target]");
    if (!numbers.length || calm || !("IntersectionObserver" in window)) return;

    // Тоо дэлгэц дээр гарч ирэхэд л өсгөж эхэлнэ
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        watcher.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    Array.prototype.forEach.call(numbers, function (el) {
      el.textContent = "0" + (el.getAttribute("data-suffix") || "");
      watcher.observe(el);
    });
  }

  // ---------- 3. Дараагийн хичээлийн цаг ----------

  // rule = { days: [1, 3, 5], hour: 10 } гэсэн хуваарьт тулгуурлан
  // одооноос хойших хамгийн ойрын хичээлийг олно
  function nextClassText(rule, dayNames) {
    var now = new Date();

    for (var add = 0; add < 8; add++) {
      var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add, rule.hour, 0);
      var isClassDay = rule.days.indexOf(day.getDay()) !== -1;

      if (isClassDay && day > now) {
        var when;
        if (add === 0) when = "өнөөдөр ";
        else if (add === 1) when = "маргааш ";
        else when = dayNames[day.getDay()] + " гарагт ";
        return "Дараагийн хичээл: " + when + rule.hour + ":00";
      }
    }
    return "";
  }

  function loadSchedule() {
    var lines = document.querySelectorAll(".next-class");
    if (!lines.length) return;

    Array.prototype.forEach.call(lines, function (line) {
      line.textContent = "Хуваарийг ачаалж байна...";
    });

    fetch("data/schedule.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        Array.prototype.forEach.call(lines, function (line) {
          var rule = data.levels[line.getAttribute("data-level")];
          line.textContent = rule ? nextClassText(rule, data.dayNames) : "";
        });
      })
      .catch(function () {
        Array.prototype.forEach.call(lines, function (line) {
          line.textContent = "Хуваарийг ачаалж чадсангүй. Төлбөр, цагийн хуудаснаас харна уу.";
          line.classList.add("next-class-error");
        });
      });
  }

  // ---------- 4. Сүүлийн 3 мэдээ ----------

  function loadLatestNews() {
    var box = document.getElementById("home-news");
    if (!box || !window.ganaaData) return;

    window.ganaaData.load({
      url: "data/medee.json",
      box: box,
      loadingText: "Мэдээг ачаалж байна...",
      emptyText: "Одоогоор мэдээ байхгүй байна.",
      isEmpty: function (list) {
        return list.length === 0;
      },
      render: function (list) {
        // Шинэ мэдээг эхэнд нь тавиад эхний 3-ыг авна
        var newest = list.slice().sort(function (a, b) {
          return a.date < b.date ? 1 : -1;
        }).slice(0, 3);

        newest.forEach(function (item, i) {
          var card = window.ganaaData.newsCard(item);
          card.style.setProperty("--i", i);
          box.appendChild(card);
        });
      }
    });
  }

  // ---------- Эхлүүлэх ----------

  startHeroWords();
  startCounters();
  loadSchedule();
  loadLatestNews();
})();
