(function () {
  var form = document.querySelector(".reg-form");
  if (!form) return;

  var key = "ncd-register-draft";
  var names = ["child_name", "age", "parent_name", "phone", "email", "level", "schedule", "note"];

  function read() {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch (e) {
      return {};
    }
  }

  function write(data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {}
  }

  function forget() {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  var saved = read();
  names.forEach(function (name) {
    var field = form.elements[name];
    if (field && saved[name]) field.value = saved[name];
  });

  var wanted = new URLSearchParams(location.search).get("level");
  var level = form.elements.level;
  if (wanted && level.querySelector('option[value="' + wanted + '"]')) {
    level.value = wanted;
  }

  function save() {
    var data = {};
    names.forEach(function (name) {
      data[name] = form.elements[name].value;
    });
    write(data);
  }
  form.addEventListener("input", save);
  form.addEventListener("change", save);

  NCDForm.addCounter(form.elements.note, 300);

  NCDForm.attach(form, function () {
    var child = form.elements.child_name.value.trim();
    var levelText = level.options[level.selectedIndex].text;
    var timeText = form.elements.schedule.options[form.elements.schedule.selectedIndex].text;
    var phone = form.elements.phone.value;

    forget();
    NCDForm.showDone(
      form,
      "Баярлалаа! Бүртгэлийг хүлээн авлаа",
      [
        "Сурагч: " + child,
        "Түвшин: " + levelText + ", цаг: " + timeText,
        phone + " дугаарт бид удахгүй холбогдоно."
      ],
      "Өөр сурагч бүртгэх"
    );
  });
})();
