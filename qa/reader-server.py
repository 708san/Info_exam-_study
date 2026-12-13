# QA-only static server. Marker simulates an unavailable origin for WebKit without its broken offline emulation.
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if Path('qa/.server-unavailable').exists():
            self.send_error(503, 'Synthetic origin unavailable')
            return
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
ThreadingHTTPServer(('127.0.0.1',8000),Handler).serve_forever()
