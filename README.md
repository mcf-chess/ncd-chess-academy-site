# NCD Chess Academy: ажиллуулах

1. VS Code дээр энэ хавтсыг нээнэ (File > Open Folder).
2. "Allow automatic tasks" гэж асуувал **Allow** дарна. Сайт өөрөө localhost:8000 дээр нээгдэнэ.
3. Автоматаар нээгдэхгүй бол: `Ctrl+Shift+B` дарна, эсвэл терминалд `python start.py` гэж бичнэ.
   Windows дээр `start.bat` дээр хоёр дарж болно.
4. Хөтөч дээр `http://localhost:8000/` нээгдэнэ. (Python 3 шаардлагатай.)

Хуудсыг `file://` (хоёр дараад шууд) нээж болохгүй. JSON унших хэсэг ажиллахгүй.
Хүсвэл VS Code-ын Live Server өргөтгөлөөр хавтсын үндсээс нь `index.html`-ийг нээж болно.

Бүртгэлийн PHP/MySQL хэсгийг (burtgel/) ажиллуулах бол `burtgel/docker-compose.yml`-г ашиглана. Энэ нь заавал биш.

---

# NCD Chess Academy

HTML, CSS, JavaScript-ээр хийсэн шатрын академийн вэбсайт. Хуудас бүр өөрийн хавтастай.

| Хавтас | Хуудас | Хариуцагч |
|---|---|---|
| `ehleh/` | Нүүр | Ganaa |
| `bidnii-tuhai/` | Бидний тухай | Enkhbileg |
| `bagsh-coach/` | Багш, Coach | Amaraa |
| `tulbur-tsag-burtgel/` | Төлбөр, цаг | Nandia |
| `burtgel/` | Бүртгэл | Sumiya |
| `holboo-barih/` | Холбоо барих | Namjilmaa |

Нийтлэг файлууд: `assets/css/style.css` (өнгө, фонт, цэс, хөл), `assets/js/layout.js` (бүх хуудасны цэс, хөл, гар утасны цэс, дээш товч, гарч ирэх анимаци), `assets/js/form-helper.js` (формын шалгалт, амжилттай мессеж), `assets/images/` (зураг, лого).

Хуудас бүрийн JavaScript өөрийн хавтас дотор:

| Файл | Юу хийдэг |
|---|---|
| `ehleh/*.js` | Нүүр хэсгийн 5 хуудас (Нүүр, бодлого, түвшин тест, мэдээ, асуулт). Дэлгэрэнгүйг `ehleh/README.md`-ээс үзнэ |
| `bidnii-tuhai/Enkhbileg.js` | Амжилтын тоонууд 0-ээс өсөж гарна |
| `bagsh-coach/Amaraa.js` | Багшийг түвшнээр шүүх, нэрээр хайх |
| `tulbur-tsag-burtgel/Nandia.js` | Төлбөр бодогч, өнөөдрийн хуваарь, цэсийн тодруулга, асуулт нэг нэгээр нээх |
| `burtgel/Sumiya.js` | Бүртгэлийн формын шалгалт, ноорог хадгалах |
| `holboo-barih/Nanjilmaa.js` | Нээлттэй эсэх, хуулах товч, зурвасын форм |

Ажиллуулах: Нүүр хэсэг JSON уншдаг тул вэб серверээр нээнэ (`python -m http.server 8000`, дараа нь `http://localhost:8000/`). Бусад хуудсыг шууд файлаар нээж болно.

Сайт: https://mcf-chess.github.io/ncd-chess-academy-site/
