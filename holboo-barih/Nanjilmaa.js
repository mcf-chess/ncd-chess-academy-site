(function () {
  "use strict";

  var BRANCHES = [
    {
      id: "branch-1",
      label: "1. Төв салбар",
      fullName: "1-р салбар — Төв салбар (Сүхбаатар дүүрэг)",
      address: "СБД, 1-р хороо, Чингисийн өргөн чөлөө, NCD Tower 4 давхар, 402 тоот",
      landmark: "Блю Скай цамхагийн зүүн урд талд",
      phone: "7711-2201",
      coach: "------",
      weekday: "09:00 – 20:00",
      weekend: "10:00 – 18:00",
      openWeekday: [9, 20],
      openWeekend: [10, 18],
      mapQuery: "Blue Sky Tower Ulaanbaatar"
    },
    {
      id: "branch-2",
      label: "2. Зайсан салбар",
      fullName: "2-р салбар — Зайсан салбар (Хан-Уул дүүрэг)",
      address: "ХУД, 11-р хороо, Зайсангийн гудамж, Star Mall 3 давхар",
      landmark: "Зайсан толгойн хойд талд",
      phone: "7711-2202",
      coach: "------",
      weekday: "10:00 – 20:00",
      weekend: "10:00 – 18:00",
      openWeekday: [10, 20],
      openWeekend: [10, 18],
      mapQuery: "Zaisan Hill Ulaanbaatar"
    },
    {
      id: "branch-3",
      label: "3. 13-р хороолол",
      fullName: "3-р салбар — 13-р хороолол (Баянзүрх дүүрэг)",
      address: "БЗД, 6-р хороо, Энхтайваны өргөн чөлөө, Оюунлаг төв 2 давхар",
      landmark: "Бөхийн өргөөний зүүн талд",
      phone: "7711-2203",
      coach: "------",
      weekday: "09:30 – 19:30",
      weekend: "10:00 – 17:00",
      openWeekday: [9.5, 19.5],
      openWeekend: [10, 17],
      mapQuery: "Wrestling Palace Ulaanbaatar"
    },
    {
      id: "branch-4",
      label: "4. Драгон салбар",
      fullName: "4-р салбар — Драгон салбар (Сонгинохайрхан дүүрэг)",
      address: "СХД, 18-р хороо, Москвагийн гудамж, Соёмбо Плаза 5 давхар",
      landmark: "Драгон төвийн баруун талд",
      phone: "7711-2204",
      coach: "------",
      weekday: "10:00 – 19:00",
      weekend: "10:00 – 17:00",
      openWeekday: [10, 19],
      openWeekend: [10, 17],
      mapQuery: "Dragon Center Ulaanbaatar"
    },
    {
      id: "branch-5",
      label: "5. Тэнгис салбар",
      fullName: "5-р салбар — Тэнгис салбар (Чингэлтэй дүүрэг)",
      address: "ЧД, 5-р хороо, Самбуугийн гудамж, Victory Center 3 давхар",
      landmark: "Тэнгис кино театрын замын эсрэг талд",
      phone: "7711-2205",
      coach: "------",
      weekday: "09:00 – 20:00",
      weekend: "10:00 – 18:00",
      openWeekday: [9, 20],
      openWeekend: [10, 18],
      mapQuery: "Tengis Cinema Ulaanbaatar"
    }
  ];

  var mainView = document.getElementById("main-contact-view");
  var singleBranchView = document.getElementById("single-branch-view");

  function isOpenNow(branch) {
    var now = new Date();
    var day = now.getDay();
    var hour = now.getHours() + now.getMinutes() / 60;
    var range = (day === 0 || day === 6) ? branch.openWeekend : branch.openWeekday;
    return hour >= range[0] && hour < range[1];
  }

  // 1. Үндсэн хуудасны 5 салбарын цэс болон картуудыг зурах
  function renderMainBranchList() {
    var navEl = document.getElementById("branch-nav");
    var gridEl = document.getElementById("branch-summary-grid");
    if (!navEl || !gridEl) return;

    navEl.innerHTML = BRANCHES.map(function (b, idx) {
      return (
        '<button type="button" class="branch-nav-btn" data-open-branch="' + idx + '">' +
          b.label +
        '</button>'
      );
    }).join("");

    gridEl.innerHTML = BRANCHES.map(function (b, idx) {
      return (
        '<article class="branch-mini-card" data-open-branch="' + idx + '">' +
          '<div>' +
            '<h4>' + b.label + '</h4>' +
            '<p>' + b.address + '</p>' +
          '</div>' +
          '<div>' +
            '<div class="branch-mini-hours">Да–Ба: ' + b.weekday + '<br>Бя–Ня: ' + b.weekend + '</div>' +
            '<span class="branch-open-link">Дэлгэрэнгүй үзэх →</span>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  // 2. Салбар дээр дарахад тухайн салбарын ТУСДАА ХУУДСЫГ нээх
  function openBranchPage(index) {
    var b = BRANCHES[index];
    if (!b || !mainView || !singleBranchView) return;

    var open = isOpenNow(b);
    var mapUrl = "https://www.google.com/maps?q=" + encodeURIComponent(b.mapQuery) + "&output=embed";

    var switchNavHtml = BRANCHES.map(function (item, idx) {
      var activeClass = idx === index ? " active" : "";
      return (
        '<button type="button" class="branch-nav-btn' + activeClass + '" data-open-branch="' + idx + '">' +
          item.label +
        '</button>'
      );
    }).join("");

    singleBranchView.innerHTML =
      '<section class="contact-hero">' +
        '<div class="contact-hero-text">' +
          '<button type="button" class="back-btn" id="back-to-contact">← Бүх салбар / Холбоо барих руу буцах</button>' +
          '<p class="contact-eyebrow">NCD CHESS ACADEMY • САЛБАРЫН ХУУДАС</p>' +
          '<h1 class="page-title">' + b.fullName + '</h1>' +
          '<p class="contact-intro">' + b.address + ' (' + b.landmark + ')</p>' +
          '<span class="branch-status ' + (open ? 'open' : 'closed') + '">' +
            (open ? '● Яг одоо нээлттэй байна' : '● Одоо хаалттай байна') +
          '</span>' +
        '</div>' +
        '<div class="contact-hero-board" aria-hidden="true">' +
          '<span class="piece p1">♞</span>' +
          '<span class="piece p2">♛</span>' +
        '</div>' +
      '</section>' +

      '<section class="contact-main">' +
        '<div class="branch-nav">' + switchNavHtml + '</div>' +

        '<div class="branch-page-grid">' +
          '<div class="branch-info-box">' +
            '<div class="contact-head">' +
              '<h2>Салбарын дэлгэрэнгүй мэдээлэл</h2>' +
              '<p>Цагийн хуваарь, хаяг болон холбогдох утас</p>' +
            '</div>' +
            '<div class="branch-detail-list">' +
              '<div class="branch-meta-item full"><span>Байршлын хаяг</span><strong>' + b.address + '</strong></div>' +
              '<div class="branch-meta-item full"><span>Баримжаа</span><strong>' + b.landmark + '</strong></div>' +
              '<div class="branch-meta-item"><span>Нээх / Хаах (Даваа – Баасан)</span><strong>' + b.weekday + '</strong></div>' +
              '<div class="branch-meta-item"><span>Нээх / Хаах (Бямба – Ням)</span><strong>' + b.weekend + '</strong></div>' +
              '<div class="branch-meta-item"><span>Салбарын утас</span><strong>' + b.phone + '</strong></div>' +
              '<div class="branch-meta-item"><span>Ахлах дасгалжуулагч</span><strong>' + b.coach + '</strong></div>' +
            '</div>' +
          '</div>' +

          '<div class="branch-large-map">' +
            '<iframe title="' + b.fullName + '" src="' + mapUrl + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
          '</div>' +
        '</div>' +

        '<form class="contact-form" id="branch-single-form" novalidate>' +
          '<div class="contact-head">' +
            '<h2>' + b.label + ' — Асуулт илгээх</h2>' +
            '<p>Энэ салбартай холбоотой асуух зүйл байвал доорх талбарыг бөглөнө үү.</p>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="form-field">' +
              '<label for="sb-name">Нэр</label>' +
              '<input type="text" id="sb-name" name="name" required>' +
              '<span class="form-error" id="sb-err-name"></span>' +
            '</div>' +
            '<div class="form-field">' +
              '<label for="sb-phone">Утасны дугаар (8 орон)</label>' +
              '<input type="tel" id="sb-phone" name="phone" inputmode="numeric" placeholder="99112233" required>' +
              '<span class="form-error" id="sb-err-phone"></span>' +
            '</div>' +
          '</div>' +
          '<div class="form-field">' +
            '<label for="sb-message">Асуулт / Зурвас</label>' +
            '<textarea id="sb-message" name="message" rows="4" placeholder="Асуух зүйлээ энд бичнэ үү..." required></textarea>' +
            '<span class="form-error" id="sb-err-message"></span>' +
          '</div>' +
          '<button type="submit" class="form-submit">Асуулт илгээх</button>' +
          '<p class="form-status" id="sb-status"></p>' +
        '</form>' +
      '</section>';

    mainView.hidden = true;
    singleBranchView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });

    var backBtn = document.getElementById("back-to-contact");
    if (backBtn) {
      backBtn.addEventListener("click", closeBranchPage);
    }

    var sbForm = document.getElementById("branch-single-form");
    if (sbForm) {
      sbForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameVal = sbForm.elements.name.value.trim();
        var phoneVal = sbForm.elements.phone.value.replace(/\s+/g, "");
        var msgVal = sbForm.elements.message.value.trim();
        var sbStatus = document.getElementById("sb-status");

        document.getElementById("sb-err-name").textContent = nameVal.length < 2 ? "Нэрээ бөглөнө үү." : "";
        document.getElementById("sb-err-phone").textContent = !/^[0-9]{8}$/.test(phoneVal) ? "8 оронтой утасны дугаар оруулна уу." : "";
        document.getElementById("sb-err-message").textContent = msgVal.length < 10 ? "Зурвас дор хаяж 10 тэмдэгттэй байна." : "";

        if (nameVal.length < 2 || !/^[0-9]{8}$/.test(phoneVal) || msgVal.length < 10) {
          sbStatus.textContent = "Талбаруудыг зөв бөглөнө үү.";
          sbStatus.className = "form-status fail";
          return;
        }

        saveMessage({
          name: nameVal,
          phone: phoneVal,
          branch: b.fullName,
          message: msgVal,
          date: new Date().toISOString()
        });

        sbStatus.textContent = b.label + " руу таны асуулт амжилттай илгээгдлээ!";
        sbStatus.className = "form-status ok";
        sbForm.reset();
      });
    }
  }

  function closeBranchPage() {
    if (!mainView || !singleBranchView) return;
    singleBranchView.hidden = true;
    mainView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-open-branch]");
    if (!trigger) return;
    e.preventDefault();
    var idx = Number(trigger.getAttribute("data-open-branch"));
    openBranchPage(idx);
  });

  renderMainBranchList();

  // 3. Үндсэн формын шалгалт ба хадгалалт
  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("form-status");
  var STORAGE_KEY = "ncd_contact_messages";

  var rules = {
    name: function (v) {
      if (v.length < 2) return "Нэрээ бөглөнө үү.";
      return "";
    },
    phone: function (v) {
      if (!/^[0-9]{8}$/.test(v.replace(/\s+/g, ""))) {
        return "Утасны дугаар 8 оронтой тоо байх ёстой.";
      }
      return "";
    },
    email: function (v) {
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        return "И-мэйл хаягийн формат буруу байна.";
      }
      return "";
    },
    message: function (v) {
      if (v.length < 10) return "Зурвас дор хаяж 10 тэмдэгттэй байх ёстой.";
      return "";
    }
  };

  function validateField(name) {
    var input = form.elements[name];
    var error = document.getElementById("err-" + name);
    var msg = rules[name](input.value.trim());
    error.textContent = msg;
    input.closest(".form-field").classList.toggle("invalid", msg !== "");
    input.setAttribute("aria-invalid", msg !== "" ? "true" : "false");
    return msg === "";
  }

  function saveMessage(data) {
    try {
      var list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      list.push(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  Object.keys(rules).forEach(function (name) {
    form.elements[name].addEventListener("blur", function () {
      validateField(name);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = "";
    status.className = "form-status";

    var allValid = true;
    Object.keys(rules).forEach(function (name) {
      if (!validateField(name)) allValid = false;
    });

    if (!allValid) {
      status.textContent = "Улаанаар тэмдэглэсэн талбаруудыг засна уу.";
      status.classList.add("fail");
      var firstBad = form.querySelector(".invalid input, .invalid textarea");
      if (firstBad) firstBad.focus();
      return;
    }

    var ok = saveMessage({
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.replace(/\s+/g, ""),
      email: form.elements.email.value.trim(),
      branch: form.elements.branch.value,
      subject: form.elements.subject.value,
      message: form.elements.message.value.trim(),
      date: new Date().toISOString()
    });

    if (ok) {
      status.textContent = "Таны зурвас илгээгдлээ. Бид тантай удахгүй холбогдоно.";
      status.classList.add("ok");
      form.reset();
    } else {
      status.textContent = "Зурвас хадгалж чадсангүй. Дахин оролдоно уу.";
      status.classList.add("fail");
    }
  });
})();