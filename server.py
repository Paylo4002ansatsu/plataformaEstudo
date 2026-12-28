import functools
import http.server
import os
import socketserver
import threading
import webbrowser

PORT = 8765
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

def main():
    handler = functools.partial(QuietHandler, directory=DIRECTORY)
    socketserver.TCPServer.allow_reuse_address = True
    try:
        httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    except OSError:
        httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    url = f"http://localhost:{port}/index.html"
    print("=" * 60)
    print("  Plataforma 80/20 — Oficial Investigador PC TO (2027)")
    print(f"  Acesse: {url}")
    print("  Pressione Ctrl+C para encerrar.")
    print("=" * 60)
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor encerrado.")
        httpd.server_close()

if __name__ == "__main__":
    main()