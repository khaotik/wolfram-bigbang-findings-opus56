#!/usr/bin/python3
"""Serves the hypergraph explorer. Needs only the Python standard library."""
import argparse
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")       # so that regenerated data shows after a reload
        super().end_headers()

    def log_request(self, *_):                              # errors are still printed
        pass


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--bind", default="127.0.0.1", metavar="ADDRESS", help="default: %(default)s, this computer only")
    ap.add_argument("--port", default=8080, type=int, help="default: %(default)s")
    a = ap.parse_args()
    try:
        server = ThreadingHTTPServer((a.bind, a.port), partial(Handler, directory=str(Path(__file__).resolve().parent)))
    except (OSError, OverflowError) as e:
        sys.exit(f"cannot listen on {a.bind}:{a.port}: {e}")
    print(f"Hypergraph explorer: http://{a.bind}:{server.server_port}/  (Ctrl+C stops it)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()


if __name__ == "__main__":
    main()
