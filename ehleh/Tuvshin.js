// Түвшин тодорхойлох тест (Tuvshin.html)
// Асуултыг нэг нэгээр нь харуулна. Асуулт, оноо, түвшнийг data/tuvshin.json-оос уншина.

(function () {
  var box = document.getElementById("wizard-area");
  if (!box || !window.ganaaData) return;

  var quiz = null;     // JSON-оос ирсэн асуултууд ба түвшнүүд
  var step = 0;        // Одоогийн асуултын дугаар (0-ээс эхэлнэ)
  var answers = [];    // Сонгосон хариултын дугаарууд
  var direction = "next"; // Асуулт солигдох чиглэл: "next" (урагш) эсвэл "back" (хойш)

  // Элемент үүсгэх богино функц
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // ---------- Асуулт харуулах ----------

  // Явцын зурвас: fill нь өргөнөө CSS transition-ээр өөрчилнө
  function makeBar(value, max, label) {
    var bar = el("div", "bar");
    var fill = el("span", "bar-fill");
    bar.appendChild(fill);

    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(max));
    bar.setAttribute("aria-valuenow", String(value));
    bar.setAttribute("aria-label", label);

    // Нэг frame хүлээж байж өргөнийг тавивал animation харагдана
    requestAnimationFrame(function () {
      fill.style.width = (value / max) * 100 + "%";
    });
    return bar;
  }

  // Нэг асуултын сонголтууд (radio товчнууд)
  function makeOptions(question) {
    var fieldset = el("fieldset", "wizard-q");
    fieldset.appendChild(el("legend", "", question.text));

    question.options.forEach(function (option, i) {
      var label = el("label", "choice");
      var input = document.createElement("input");

      input.type = "radio";
      input.name = "answer";
      input.value = String(i);
      input.checked = answers[step] === i;

      label.appendChild(input);
      label.appendChild(el("span", "", option.label));
      fieldset.appendChild(label);
    });

    return fieldset;
  }

  function showQuestion() {
    var total = quiz.questions.length;
    var isLast = step === total - 1;

    var form = el("form", "box wizard-card slide-" + direction);
    form.noValidate = true;

    var options = makeOptions(quiz.questions[step]);
    var warning = el("p", "form-error");
    warning.setAttribute("role", "alert");

    var back = el("button", "btn btn-plain", "Өмнөх");
    back.type = "button";
    back.disabled = step === 0;

    var next = el("button", "btn", isLast ? "Үр дүн харах" : "Дараагийн асуулт");
    next.type = "submit";

    var buttons = el("div", "buttons wizard-buttons");
    buttons.appendChild(back);
    buttons.appendChild(next);

    form.appendChild(el("p", "wizard-step", "Асуулт " + (step + 1) + " / " + total));
    form.appendChild(makeBar(step, total, "Тестийн явц"));
    form.appendChild(options);
    form.appendChild(warning);
    form.appendChild(buttons);

    box.innerHTML = "";
    box.appendChild(form);

    // Хариулт сонговол алдааны мэдээллийг арилгана
    form.addEventListener("change", function () {
      warning.textContent = "";
      options.classList.remove("is-invalid");
    });

    back.addEventListener("click", function () {
      step--;
      direction = "back";
      showQuestion();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var chosen = form.querySelector("input[name=answer]:checked");

      // Хариулаагүй бол цааш явуулахгүй
      if (!chosen) {
        warning.textContent = "Хариултаа сонгоно уу.";
        options.classList.add("is-invalid");
        return;
      }

      answers[step] = Number(chosen.value);

      direction = "next";
      if (isLast) {
        showResult();
      } else {
        step++;
        showQuestion();
      }
    });
  }

  // ---------- Үр дүн ----------

  // Сонгосон хариулт бүрийн онооны нийлбэр
  function totalScore() {
    var score = 0;
    quiz.questions.forEach(function (question, i) {
      score += question.options[answers[i]].points;
    });
    return score;
  }

  // Оноонд тохирох түвшинг олно (levels нь upTo-оор өсөхөөр эрэмбэлэгдсэн)
  function findLevel(score) {
    var levels = quiz.levels;
    for (var i = 0; i < levels.length; i++) {
      if (score <= levels[i].upTo) return levels[i];
    }
    return levels[levels.length - 1];
  }

  function restart() {
    step = 0;
    answers = [];
    direction = "next";
    showQuestion();
  }

  function showResult() {
    var score = totalScore();
    var maxScore = quiz.levels[quiz.levels.length - 1].upTo;
    var level = findLevel(score);

    var join = el("a", "btn", "Энэ түвшинд бүртгүүлэх");
    join.href = "../burtgel/burtgel/index.html?level=" + level.value;

    var again = el("button", "btn btn-plain", "Дахин эхлэх");
    again.type = "button";
    again.addEventListener("click", restart);

    var buttons = el("div", "buttons");
    buttons.appendChild(join);
    buttons.appendChild(again);

    var card = el("div", "box wizard-card wizard-result");
    card.setAttribute("role", "status");
    card.setAttribute("tabindex", "-1");
    card.appendChild(el("p", "wizard-step", "Үр дүн"));
    card.appendChild(el("h2", "", "Танд " + level.name + " тохирно"));
    card.appendChild(el("p", "", "Оноо: " + score + " / " + maxScore));
    card.appendChild(makeBar(score, maxScore, "Оноо"));
    card.appendChild(el("p", "", level.text));
    card.appendChild(buttons);

    box.innerHTML = "";
    box.appendChild(card);
    card.focus();
  }

  // ---------- Эхлүүлэх ----------

  window.ganaaData.load({
    url: "data/tuvshin.json",
    box: box,
    loadingText: "Асуултуудыг ачаалж байна...",
    emptyText: "Одоогоор тестийн асуулт байхгүй байна.",
    isEmpty: function (data) {
      return !data.questions || data.questions.length === 0;
    },
    render: function (data) {
      quiz = data;
      restart();
    }
  });
})();
