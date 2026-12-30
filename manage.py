"""Convenience CLI runner so `python manage.py runserver` works seamlessly (auto-uses .venv)."""

import os
import socket
import subprocess
import sys


def _ensure_venv():
    """Re-execute with local .venv Python whenever available."""
    base_dir = os.path.abspath(os.path.dirname(__file__))
    venv_python = os.path.join(base_dir, ".venv", "Scripts", "python.exe")
    if os.path.isfile(venv_python) and os.path.normcase(sys.executable) != os.path.normcase(venv_python):
        raise SystemExit(subprocess.call([venv_python, __file__, *sys.argv[1:]]))


def _port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.4)
        return sock.connect_ex(("127.0.0.1", port)) == 0


def main():
    _ensure_venv()

    args = sys.argv[1:]
    cmd = args[0].lower() if args else "runserver"

    if cmd != "runserver":
        print("Usage: python manage.py runserver [host:port | port]")
        raise SystemExit(1)

    host = "0.0.0.0"
    port = int(os.environ.get("PORT", 5000))
    explicit_port = False

    if len(args) > 1:
        target = args[1]
        explicit_port = True
        if ":" in target:
            h, p = target.rsplit(":", 1)
            host = h or host
            port = int(p)
        elif target.isdigit():
            port = int(target)

    if not explicit_port and _port_in_use(port):
        print(f"Note: Port {port} is already serving http://127.0.0.1:{port}. Starting a fresh instance on port 8000...")
        port = 8000

    from app import create_app

    app = create_app()
    app.run(host=host, port=port, debug=app.config["DEBUG"])


if __name__ == "__main__":
    main()
