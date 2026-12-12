"""Preview the website on your computer with clean addresses, like the live site.

    python3 serve.py          then open http://localhost:8000
    python3 serve.py 8766     (another port)

GitHub Pages serves /about from about.html; Python's own http.server doesn't,
so this small server does the same: if /about isn't a file, it serves about.html.
"""
import contextlib
import http.server
import os
import socket
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))


class CleanURLHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        path, _, rest = self.path.partition("?")
        local = self.translate_path(path)
        if not os.path.exists(local) and not path.endswith("/") and os.path.isfile(local + ".html"):
            self.path = path + ".html" + ("?" + rest if rest else "")
        elif not os.path.exists(local):
            self.path = "/404.html"
            local404 = self.translate_path(self.path)
            f = open(local404, "rb")
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(os.fstat(f.fileno()).st_size))
            self.end_headers()
            return f
        return super().send_head()


class DualStackServer(http.server.ThreadingHTTPServer):
    """Answers on both 127.0.0.1 and ::1, so "localhost" always works."""
    address_family = socket.AF_INET6

    def server_bind(self):
        with contextlib.suppress(Exception):
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        return super().server_bind()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"York English preview: http://localhost:{port}", flush=True)
    DualStackServer(("::", port), CleanURLHandler).serve_forever()
