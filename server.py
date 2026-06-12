import http.server
import socketserver
import sys

PORT = 8081

class SafeMIMERequestHandler(http.server.SimpleHTTPRequestHandler):
    def guess_type(self, path):
        # Enforce exact MIME types to bypass Windows registry overrides
        if path.endswith('.css'):
            return 'text/css'
        elif path.endswith('.js'):
            return 'application/javascript'
        elif path.endswith('.html'):
            return 'text/html'
        elif path.endswith('.png'):
            return 'image/png'
        elif path.endswith('.jpg') or path.endswith('.jpeg'):
            return 'image/jpeg'
        elif path.endswith('.webp'):
            return 'image/webp'
        elif path.endswith('.svg'):
            return 'image/svg+xml'
        return super().guess_type(path)

# Allow immediate reuse of the port when restarted
socketserver.TCPServer.allow_reuse_address = True

try:
    with socketserver.TCPServer(("", PORT), SafeMIMERequestHandler) as httpd:
        print(f"SUTRA Dev Server: Serving locally at http://localhost:{PORT}")
        print("MIME type overrides active (bypassing Windows registry).")
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\nStopping SUTRA Dev Server...")
    sys.exit(0)
except Exception as e:
    print(f"Error starting server: {e}")
    sys.exit(1)
