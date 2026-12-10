function setStatus(el, state, text) {
  el.className = 'status status-' + state;
  el.textContent = text;
}

async function request(url, options) {
  if (location.protocol === 'file:') {
    throw new Error('Хуудсыг файлаар нээсэн байна. Мэдээлэл ачаалахын тулд "node server.js" эсвэл Live Server-ээр (http://…) нээнэ үү.');
  }
  try {
    return await fetch(url, options);
  } catch (err) {
    throw new Error('Сүлжээний алдаа: серверт холбогдож чадсангүй. Сервер ажиллаж байгаа эсэхийг шалгана уу.');
  }
}

async function getJsonArray(url) {
  const res = await request(url);
  if (!res.ok) {
    throw new Error('HTTP ' + res.status + ': "' + url + '" файл олдсонгүй');
  }
  let data;
  try {
    data = await res.json();
  } catch (e) {
    throw new Error('JSON формат буруу байна');
  }
  if (!Array.isArray(data)) {
    throw new Error('JSON нь массив биш байна');
  }
  return data;
}

function formatDate(iso) {
  const d = new Date(iso);
  if (typeof iso !== 'string' || isNaN(d)) return '—';
  const pad = n => String(n).padStart(2, '0');
  return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) +
         ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
