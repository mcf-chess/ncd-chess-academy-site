(function () {
  var script = document.currentScript;
  var base = script.getAttribute("data-base") || "";
  var root = document.documentElement;
  root.classList.add("js");

  var links = [
    { text: "Нүүр", href: "ehleh/Ganaa.html" },
    { text: "Бидний тухай", href: "bidnii-tuhai/Enkhbileg.html" },
    { text: "Багш, Coach", href: "bagsh-coach/Amaraa.html" },
    { text: "Төлбөр, цаг", href: "tulbur-tsag-burtgel/Nandia.html" },
    { text: "Бүртгэл", href: "burtgel/burtgel/index.html" },
    { text: "Холбоо барих", href: "holboo-barih/Nanjilmaa.html" }
  ];

  var here = decodeURIComponent(location.pathname);
  var logo = base + "assets/images/ncdlogo-white.png";

  var icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = base + "assets/images/favicon.png";
  document.head.appendChild(icon);

  var nav = links.map(function (l) {
    var active = here.indexOf("/" + l.href.split("/")[0] + "/") !== -1 ? ' class="active" aria-current="page"' : "";
    return '<a href="' + base + l.href + '"' + active + ">" + l.text + "</a>";
  }).join("");

  var header = document.getElementById("site-header");
  header.className = "site-header";
  header.innerHTML =
    '<div class="container">' +
    '<a class="site-logo" href="' + base + 'ehleh/Ganaa.html">' +
    '<img src="' + logo + '" alt="NCD Chess Academy"></a>' +
    '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Цэс нээх">' +
    "<span></span><span></span><span></span></button>" +
    '<nav class="site-nav" id="site-nav">' + nav + "</nav></div>";

  var footer = document.getElementById("site-footer");
  footer.className = "site-footer";
  footer.textContent = "© " + new Date().getFullYear() + " NCD Chess Academy";

  var toggle = header.querySelector(".nav-toggle");

  function setMenu(open) {
    header.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Цэс хаах" : "Цэс нээх");
  }

  toggle.addEventListener("click", function () {
    setMenu(!header.classList.contains("open"));
  });

  header.querySelector(".site-nav").addEventListener("click", function (e) {
    if (e.target.tagName === "A") setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  var topButton = document.createElement("button");
  topButton.type = "button";
  topButton.className = "to-top";
  topButton.setAttribute("aria-label", "Дээшээ очих");
  topButton.textContent = "↑";
  document.body.appendChild(topButton);

  topButton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle("scrolled", y > 10);
    topButton.classList.toggle("show", y > 400);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var items = document.querySelectorAll(
    ".card, .box, .step, .stat, .coach-card, .price-card, .about-quote, .about-figure, .fact, .bottom-box"
  );

  if (!("IntersectionObserver" in window)) return;

  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        watcher.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  Array.prototype.forEach.call(items, function (item, i) {
    item.classList.add("reveal");
    item.style.transitionDelay = (i % 3) * 80 + "ms";
    watcher.observe(item);
  });
})();
