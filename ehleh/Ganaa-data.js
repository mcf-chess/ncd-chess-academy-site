// Нүүр хэсгийн хуудсуудад нийтлэг ашиглах функцүүд:
// JSON ачаалах, төлөв харуулах, мэдээний карт үүсгэх.

(function () {
  // Мэдээний ангиллын нэр (medee.json дахь category-той таарна)
  var categoryNames = {
    tulaan: "Тэмцээн",
    hicheel: "Хичээл",
    zuvlumj: "Зөвлөмж"
  };

  // Ачаалж буй / хоосон / алдаатай төлөвийг box дотор харуулна.
  // retry өгвөл "Дахин оролдох" товч нэмнэ.
  function showState(box, kind, text, retry) {
    box.innerHTML = "";

    var state = document.createElement("div");
    state.className = "state state-" + kind;
    state.setAttribute("role", kind === "error" ? "alert" : "status");

    if (kind === "loading") {
      var spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      state.appendChild(spinner);
    }

    var message = document.createElement("p");
    message.textContent = text;
    state.appendChild(message);

    if (retry) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = "Дахин оролдох";
      button.addEventListener("click", retry);
      state.appendChild(button);
    }

    box.appendChild(state);
  }

  // JSON файлыг fetch-ээр уншиж, төлөвийг нь харуулна.
  // options:
  //   url       - JSON файлын зам
  //   box       - төлөв харуулах элемент
  //   content   - ачаалж дуустал нуух элемент (заавал биш)
  //   isEmpty   - өгөгдөл хоосон эсэхийг шалгах функц (заавал биш)
  //   render    - өгөгдлийг дэлгэцэнд гаргах функц
  function load(options) {
    var box = options.box;

    function run() {
      if (options.content) options.content.hidden = true;
      showState(box, "loading", options.loadingText || "Ачаалж байна...");

      fetch(options.url, { cache: "no-store" })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          if (options.isEmpty && options.isEmpty(data)) {
            showState(box, "empty", options.emptyText || "Мэдээлэл олдсонгүй.");
            return;
          }
          box.innerHTML = "";
          if (options.content) options.content.hidden = false;
          options.render(data);
        })
        .catch(function () {
          showState(box, "error", errorText(), run);
        });
    }

    run();
  }

  // file:// -ээр нээсэн үед fetch ажилладаггүй тул тусад нь тайлбарлана
  function errorText() {
    if (location.protocol === "file:") {
      return "Энэ хуудас өгөгдлөө JSON файлаас уншдаг тул файл хэлбэрээр биш, вэб серверээр нээнэ үү (README-г үзнэ үү).";
    }
    return "Өгөгдлийг ачаалж чадсангүй. Холболтоо шалгаад дахин оролдоно уу.";
  }

  // "2026-12-20" -> "2026 оны 12-р сарын 20"
  function formatDate(text) {
    var parts = text.split("-");
    return parts[0] + " оны " + Number(parts[1]) + "-р сарын " + Number(parts[2]);
  }

  // Мэдээний нэг карт. onOpen өгвөл "Дэлгэрэнгүй" товч нэмнэ.
  function newsCard(item, onOpen) {
    var card = document.createElement("article");
    card.className = "box news-card enter";

    var meta = document.createElement("p");
    meta.className = "news-meta";

    var tag = document.createElement("span");
    tag.className = "tag tag-" + item.category;
    tag.textContent = categoryNames[item.category] || "Мэдээ";

    var time = document.createElement("time");
    time.setAttribute("datetime", item.date);
    time.textContent = formatDate(item.date);

    meta.appendChild(tag);
    meta.appendChild(time);

    var title = document.createElement("h3");
    title.textContent = item.title;

    var summary = document.createElement("p");
    summary.textContent = item.summary;

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(summary);

    if (onOpen) {
      var more = document.createElement("button");
      more.type = "button";
      more.className = "link-btn";
      more.textContent = "Дэлгэрэнгүй →";
      more.addEventListener("click", function () {
        onOpen(item, more);
      });
      card.appendChild(more);
    }

    return card;
  }

  // Бусад файлаас window.ganaaData гэж дуудна
  window.ganaaData = {
    load: load,
    showState: showState,
    newsCard: newsCard,
    formatDate: formatDate,
    categoryNames: categoryNames
  };
})();
