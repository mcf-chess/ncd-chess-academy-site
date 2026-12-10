var NCDForm = (function () {
  function messageFor(field) {
    var v = field.validity;
    if (v.valueMissing) {
      if (field.type === "checkbox") return "Зөвшөөрөх шаардлагатай.";
      if (field.tagName === "SELECT") return "Сонгоно уу.";
      return "Энэ талбарыг бөглөнө үү.";
    }
    if (v.patternMismatch) return field.title || "Буруу форматтай байна.";
    if (v.typeMismatch) return "Зөв утга оруулна уу.";
    if (v.rangeUnderflow) return "Хамгийн багадаа " + field.min + " байна.";
    if (v.rangeOverflow) return "Хамгийн ихдээ " + field.max + " байна.";
    if (v.stepMismatch) return field.step + "-ын үржвэр байх ёстой.";
    return field.validationMessage;
  }

  function errorBox(field) {
    return document.getElementById("error-" + field.id);
  }

  function makeBox(field) {
    var box = document.createElement("p");
    box.className = "form-error";
    box.id = "error-" + field.id;
    box.setAttribute("aria-live", "polite");
    var anchor = field.type === "checkbox" ? field.closest("label") || field : field;
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    return box;
  }

  function clearError(field) {
    var box = errorBox(field);
    if (box) box.textContent = "";
    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }

  function showError(field, text) {
    var box = errorBox(field) || makeBox(field);
    box.textContent = text;
    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", box.id);
  }

  function checkField(field) {
    if (field.checkValidity()) {
      clearError(field);
      return true;
    }
    showError(field, messageFor(field));
    return false;
  }

  function attach(form, onValid) {
    form.noValidate = true;

    var fields = Array.prototype.slice.call(
      form.querySelectorAll("input, select, textarea")
    ).filter(function (f) {
      return f.type !== "radio" && f.type !== "hidden" && f.type !== "submit";
    });

    fields.forEach(function (field, i) {
      if (!field.id) field.id = "field-" + (field.name || i);
      makeBox(field);
      if (field.type === "tel") {
        field.addEventListener("input", function () {
          field.value = field.value.replace(/\D/g, "").slice(0, 8);
        });
      }
      field.addEventListener("blur", function () {
        if (field.type !== "checkbox") checkField(field);
      });
      field.addEventListener("change", function () {
        checkField(field);
      });
      field.addEventListener("input", function () {
        if (field.classList.contains("is-invalid")) checkField(field);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (field) {
        if (!checkField(field) && !firstBad) firstBad = field;
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }
      if (onValid) onValid(form);
    });
  }

  function clearAll(form) {
    Array.prototype.forEach.call(
      form.querySelectorAll(".is-invalid"),
      clearError
    );
  }

  function showDone(form, title, lines, buttonText) {
    var box = document.createElement("div");
    box.className = "done-box";
    box.setAttribute("role", "status");
    box.tabIndex = -1;

    var heading = document.createElement("h3");
    heading.textContent = title;
    box.appendChild(heading);

    lines.forEach(function (text) {
      var p = document.createElement("p");
      p.textContent = text;
      box.appendChild(p);
    });

    var again = document.createElement("button");
    again.type = "button";
    again.className = "btn";
    again.textContent = buttonText;
    box.appendChild(again);

    form.hidden = true;
    form.parentNode.insertBefore(box, form.nextSibling);
    box.focus();
    box.scrollIntoView({ behavior: "smooth", block: "center" });

    again.addEventListener("click", function () {
      box.remove();
      form.reset();
      clearAll(form);
      form.hidden = false;
      var first = form.querySelector("input, select, textarea");
      if (first) first.focus();
    });
  }

  function addCounter(textarea, max) {
    var counter = document.createElement("small");
    counter.className = "char-count";
    textarea.maxLength = max;
    textarea.parentNode.insertBefore(counter, textarea.nextSibling);

    function update() {
      counter.textContent = textarea.value.length + " / " + max;
    }
    textarea.addEventListener("input", update);
    textarea.form.addEventListener("reset", function () {
      setTimeout(update, 0);
    });
    update();
  }

  return {
    attach: attach,
    checkField: checkField,
    showDone: showDone,
    addCounter: addCounter
  };
})();
