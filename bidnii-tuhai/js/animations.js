/* Бие даалт 2: нийтлэг animation (бүх "Бидний тухай" хуудсанд)
   - гүйлгэхэд хэсэг доороос гарч ирэх
   - тоо 0-ээс өсөх (window.AboutAnim.countUp: медалийн тоонд)
   - 10 жилийн аялал (зөвхөн #aylal байгаа хуудсанд) */
(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;

  /* Тоог 0-ээс эцсийн утга хүртэл нэмнэ. Хөдөлгөөн багасгах тохиргоотой бол шууд харуулна */
  function countUp(el, target, suffix) {
    suffix = suffix || "";
    target = Math.round(Number(target));
    if (reduceMotion || target <= 0) {
      el.textContent = target + suffix;
      return;
    }
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const timer = setInterval(function () {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current + suffix;
    }, 40);
  }
  window.AboutAnim = { countUp: countUp };

  /* ===== 10 жилийн аялал: морь нүүдэл бүрт нэг алхам урагшилна ===== */
  function initTimeline() {
    const box = document.getElementById("aylal");
    if (!box) return;
    const knight = box.querySelector(".timeline__knight");
    const squares = box.querySelectorAll(".timeline__square");
    const steps = box.querySelectorAll(".timeline__step");
    const replay = box.querySelector(".timeline__replay");
    const total = squares.length;
    let timers = [];

    box.classList.add("js");

    function place(i) {
      knight.style.left = ((i + 0.5) / total * 100) + "%";
    }
    function reach(i) {
      squares[i].classList.add("is-reached");
      steps[i].classList.add("is-reached");
    }
    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      squares.forEach(function (s) { s.classList.remove("is-reached"); });
      steps.forEach(function (s) { s.classList.remove("is-reached"); });
      knight.classList.remove("hop");
      place(0);
    }
    function hopTo(i) {
      knight.classList.remove("hop");
      void knight.offsetWidth;          // animation-ыг дахин эхлүүлнэ
      knight.classList.add("hop");
      place(i);
      reach(i);
    }
    function play() {
      reset();
      reach(0);
      for (let i = 1; i < total; i++) {
        timers.push(setTimeout(function () { hopTo(i); }, i * 2000));
      }
    }

    // Хөдөлгөөн багасгах тохиргоотой бол бүх алхмыг шууд харуулна
    if (reduceMotion || !canObserve) {
      squares.forEach(function (_, i) { reach(i); });
      place(total - 1);
      replay.hidden = true;
      return;
    }

    place(0);
    replay.addEventListener("click", play);
    const obs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        play();
        obs.disconnect();
      }
    }, { threshold: 0.4 });
    obs.observe(box.querySelector(".timeline__track"));
  }

  initTimeline();
  if (reduceMotion || !canObserve) return;

  /* Харагдах үед нэг удаа ажиллана. Урт хэсэгт threshold 0 ашиглана (жижиг дэлгэц дээр хэзээ ч харагдахгүй байх эрсдэлээс сэргийлнэ) */
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("is-visible");
      observer.unobserve(el);
    });
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(".about-page .about-section, .about-quote, .statement").forEach(function (el) {
    if (el.classList.contains("about-section") || el.classList.contains("statement")) el.classList.add("reveal");
    observer.observe(el);
  });
})();
