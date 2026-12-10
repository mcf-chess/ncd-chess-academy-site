let tanhim = 0;
let online = 0;

const $ = id => document.getElementById(id);

// Тоо нэмэгдэхэд үсрэх animation-ыг дахин эхлүүлнэ
function bump(el) {
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}

function update() {
  const total = tanhim + online;

  // Нийт 0 бол 50:50, бусад үед: тал / нийт × 100
  const pA = total === 0 ? 50 : Math.round(tanhim / total * 100);
  const pB = 100 - pA; // нийлбэр яг 100 болно

  $("countA").textContent = tanhim;
  $("countB").textContent = online;
  $("total").textContent = total;
  $("percentA").textContent = pA + "%";
  $("percentB").textContent = pB + "%";
  $("barA").style.width = pA + "%";
  $("barB").style.width = pB + "%";
}

$("btnA").addEventListener("click", () => { tanhim++; update(); bump($("countA")); });
$("btnB").addEventListener("click", () => { online++; update(); bump($("countB")); });
$("reset").addEventListener("click", () => { tanhim = 0; online = 0; update(); });

update();
