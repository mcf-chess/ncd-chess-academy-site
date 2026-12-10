# Сайтыг нэг дарж ажиллуулна: python start.py
# fetch (JSON унших) нь file:// дээр ажилладаггүй тул локал сервер хэрэгтэй.
import runpy, threading, webbrowser, os

os.chdir(os.path.dirname(os.path.abspath(__file__)))
threading.Timer(1.0, lambda: webbrowser.open("http://localhost:8000/")).start()
runpy.run_path("server.py")
