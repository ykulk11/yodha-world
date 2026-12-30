"""Run the local portfolio with just the Python standard library."""
import argparse
import errno
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

ROOT = Path(__file__).resolve().parent


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if path == ROOT:
            self.path = "/index.html"
        elif path != ROOT / "index.html" and not (
            {ROOT / "assets", ROOT / "data"} & set(path.parents)
        ):
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8042), Site)
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Yodha Kulkarni  •  {url}\nPress Control-C to stop.", flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
