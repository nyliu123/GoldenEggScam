from flask import Flask, render_template
import os
import json
import threading
import subprocess
import sys
import time

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_PATH = os.path.join(BASE_DIR, 'static', 'config.json')

with open(CONFIG_PATH, 'r', encoding='utf-8') as f:
    cfg = json.load(f)

HOST = cfg.get('HOST', '127.0.0.1')
PORT = cfg.get('PORT', 8000)

# 让根目录下的 index.html 可访问
@app.route('/')
def index():
    # 渲染 templates/index.html
    return render_template('index.html')

@app.route("/shutdown", methods=["GET", "POST"])
def shutdown():
    pid = os.getpid()

    def stop_server():
        time.sleep(0.5)
        subprocess.Popen(
            ["taskkill", "/F", "/PID", str(pid)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    threading.Thread(target=stop_server).start()

    return "Server shutting down..."


if __name__ == '__main__':
    try:
        subprocess.Popen(["python", "-m", "webbrowser", f"http://{HOST}:{PORT}"])
        app.run(host=HOST, port=PORT, threaded=True, use_reloader=False)
    except KeyboardInterrupt:
        print("game stopped by keyboard interrupt")
    except Exception as e:
        print(f"error: {type(e).__name__}: {e}")
        sys.exit(1)