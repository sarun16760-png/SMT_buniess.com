import http.server, socketserver, webbrowser, os
from threading import Timer
PORT = 8000
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
    def log_message(self, f, *a): pass
Timer(1, lambda: webbrowser.open(f'http://localhost:{PORT}')).start()
print(f"\n✅  SMT ENTERPRISES BUSINESS SUITE\n🌐  http://localhost:{PORT}\n⏹   Ctrl+C to stop\n")
with socketserver.TCPServer(("",PORT),H) as s: s.serve_forever()
