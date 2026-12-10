from http.server import SimpleHTTPRequestHandler, HTTPServer
import json


class Handler(SimpleHTTPRequestHandler):

    def guess_type(self, path):
        # Текст файлд UTF-8 кодчлолыг хэлж өгнө (Монгол үсэг эвдрэхгүй)
        t = super().guess_type(path)
        if t.startswith("text/"):
            return t + "; charset=utf-8"
        return t

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path != "/api/register":
            return self.reply(404, {"message": "Endpoint олдсонгүй"})

        try:
            size = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(size))
        except Exception:
            return self.reply(400, {"message": "Буруу JSON"})

        if not data.get("name") or not data.get("phone"):
            return self.reply(422, {"message": "Нэр, утас шаардлагатай"})

        self.reply(200, {
            "message": "Бүртгэл хүлээн авлаа, " + data["name"],
            "saved": False
        })

    def reply(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


print("Сервер ажиллаж байна: http://localhost:8000")
HTTPServer(("localhost", 8000), Handler).serve_forever()