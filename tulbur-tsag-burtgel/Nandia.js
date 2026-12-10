(function () {
  function money(n) {
    return n.toLocaleString("en-US") + "₮";
  }

  var plan = document.getElementById("calc-plan");
  var months = document.getElementById("calc-months");
  var second = document.getElementById("calc-second");
  var result = document.getElementById("calc-result");

  function calculate() {
    var price = Number(plan.value);
    if (!price) {
      result.textContent = "Түвшнээ сонгоод төлөх дүнгээ харна уу.";
      return;
    }

    var n = Number(months.value);
    var full = price * n;
    var secondOff = second.checked ? 10 : 0;
    var advanceOff = n >= 3 ? 5 : 0;
    var off = Math.max(secondOff, advanceOff);
    var total = Math.round(full * (100 - off) / 100);

    var text = "Төлөх дүн: " + money(total);
    if (off > 0) {
      text += " (" + off + "% хөнгөлөлттэй, " + money(full - total) + " хэмнэнэ)";
    }
    if (secondOff && advanceOff) {
      text += ". Хөнгөлөлтүүдийг нэгтгэхгүй тул илүү их хөнгөлөлтийг тооцлоо.";
    }
    result.textContent = text;
  }

  if (plan && months && second && result) {
    plan.addEventListener("change", calculate);
    months.addEventListener("change", calculate);
    second.addEventListener("change", calculate);
  }

  var day = new Date().getDay();
  var table = document.querySelector("table");
  if (table && day >= 1 && day <= 6) {
    Array.prototype.forEach.call(table.rows, function (row) {
      if (row.cells[day]) row.cells[day].classList.add("today");
    });
  }

  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
  var subLinks = Array.prototype.slice.call(document.querySelectorAll(".subnav a"));

  function markSection() {
    var current = panels[0];
    panels.forEach(function (panel) {
      if (panel.getBoundingClientRect().top <= 140) current = panel;
    });
    subLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + current.id;
      link.classList.toggle("current", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  var waiting = false;
  window.addEventListener("scroll", function () {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () {
      markSection();
      waiting = false;
    });
  }, { passive: true });
  markSection();

  var questions = Array.prototype.slice.call(document.querySelectorAll("#zaavar details"));
  questions.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      questions.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  var form = document.querySelector("#batalgaajuulah form");
  if (!form) return;

  var formPlan = document.getElementById("plan");
  var amount = document.getElementById("amount");
  formPlan.addEventListener("change", function () {
    var option = formPlan.options[formPlan.selectedIndex];
    var price = option.getAttribute("data-price");
    if (price) amount.value = price;
  });

  NCDForm.attach(form, function () {
    var parent = document.getElementById("parent").value.trim();
    var child = document.getElementById("child").value.trim();
    var paid = Number(amount.value);
    NCDForm.showDone(
      form,
      "Баярлалаа, " + parent + "!",
      [
        child + "-ийн төлбөрийн мэдээллийг хүлээн авлаа.",
        "Шилжүүлсэн дүн: " + money(paid) + ". Бид баталгаажуулж, тантай холбогдоно."
      ],
      "Өөр төлбөр бүртгэх"
    );
  });
})();
