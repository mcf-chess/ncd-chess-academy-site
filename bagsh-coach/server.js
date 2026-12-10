const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT = path.join(__dirname, '..');
const FOLDER = path.basename(__dirname);
const DELAY = 400;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function handleQuestion(req, res) {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    let data;
    try {
      data = JSON.parse(body);
    } catch (e) {
      return sendJson(res, 400, { ok: false, errors: ['JSON буруу байна'] });
    }

    const errors = [];
    if (typeof data.name !== 'string' || data.name.trim().length < 2) {
      errors.push('Нэр 2-оос доошгүй тэмдэгттэй байна');
    }
    if (typeof data.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('И-мэйл хаяг буруу байна');
    }
    if (!Number.isInteger(data.coachId)) {
      errors.push('Багшаа сонгоно уу');
    }
    if (typeof data.message !== 'string' || data.message.trim().length < 10) {
      errors.push('Асуулт 10-аас доошгүй тэмдэгттэй байна');
    }
    if (data.format !== null && data.format !== undefined &&
        data.format !== 'private' && data.format !== 'group') {
      errors.push('Хичээлийн хэлбэр буруу байна');
    }
    if (typeof data.wantsReply !== 'boolean') {
      errors.push('wantsReply талбар true/false байна');
    }

    if (errors.length > 0) {
      return sendJson(res, 400, { ok: false, errors: errors });
    }

    sendJson(res, 201, {
      ok: true,
      message: 'Таны асуултыг хүлээн авлаа',
      saved: false,
      receivedAt: new Date().toISOString(),
      received: data
    });
  });
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const target = urlPath === '/' ? '/' + FOLDER + '/Amaraa.html' : urlPath;
  const filePath = path.join(ROOT, target);

  if (!filePath.startsWith(ROOT)) {
    return sendJson(res, 403, { ok: false, errors: ['Хориотой зам'] });
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }
    const type = TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  console.log(new Date().toISOString(), req.method, req.url);
  setTimeout(() => {
    if (req.method === 'POST' && req.url === '/api/questions') {
      return handleQuestion(req, res);
    }
    if (req.method === 'POST') {
      return sendJson(res, 404, { ok: false, errors: ['Ийм endpoint байхгүй'] });
    }
    if (req.method === 'GET') {
      return serveStatic(req, res);
    }
    sendJson(res, 405, { ok: false, errors: ['Зөвшөөрөгдөөгүй метод'] });
  }, DELAY);
});

server.listen(PORT, () => {
  console.log('Сервер ажиллаж байна: http://localhost:' + PORT + '/' + FOLDER + '/Amaraa.html');
});
