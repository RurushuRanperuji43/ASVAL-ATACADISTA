from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import base64
import binascii
import json
import mimetypes
import os
import re
import socket
import time
import uuid
import webbrowser


ROOT = Path(__file__).resolve().parent
CATALOG_PATH = ROOT / "catalog.json"
ASSETS_DIR = ROOT / "assets"
MAX_BODY_BYTES = 50 * 1024 * 1024


class AsvalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/api/catalog":
            self.send_catalog()
            return

        if self.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        route = self.path.split("?", 1)[0]
        if route == "/api/catalog":
            self.save_catalog()
            return
        if route == "/api/assets":
            self.save_assets()
            return
        self.send_json({"error": "Rota nao encontrada."}, status=404)

    def send_catalog(self):
        if not CATALOG_PATH.exists():
            self.send_json({})
            return

        try:
            data = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            self.send_json({"error": "catalog.json invalido."}, status=500)
            return

        self.send_json(data)

    def save_catalog(self):
        payload = self.read_json_body()
        if payload is None:
            return

        if not isinstance(payload, dict):
            self.send_json({"error": "Catalogo invalido."}, status=400)
            return

        try:
            write_json_atomic(CATALOG_PATH, payload)
        except OSError as error:
            self.send_json({"error": f"Nao foi possivel salvar: {error}"}, status=500)
            return

        self.send_json({"ok": True, "path": "catalog.json"})

    def save_assets(self):
        payload = self.read_json_body()
        if payload is None:
            return

        files = payload.get("files") if isinstance(payload, dict) else None
        if not isinstance(files, list):
            self.send_json({"error": "Envie uma lista de arquivos."}, status=400)
            return

        ASSETS_DIR.mkdir(exist_ok=True)
        saved_files = []

        for item in files:
            if not isinstance(item, dict):
                continue

            original_name = str(item.get("name") or "produto.jpg")
            mime_type = str(item.get("type") or "image/jpeg")
            raw_data = str(item.get("data") or "")

            try:
                binary, detected_type = decode_image_payload(raw_data, mime_type)
            except ValueError:
                continue

            file_name = safe_asset_name(original_name, detected_type)
            target = (ASSETS_DIR / file_name).resolve()
            if ROOT not in target.parents:
                continue

            target.write_bytes(binary)
            saved_files.append({"path": f"assets/{file_name}"})

        if not saved_files:
            self.send_json({"error": "Nenhuma imagem valida foi salva."}, status=400)
            return

        self.send_json({"files": saved_files})

    def read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json({"error": "Tamanho invalido."}, status=400)
            return None

        if length <= 0:
            self.send_json({"error": "Corpo vazio."}, status=400)
            return None

        if length > MAX_BODY_BYTES:
            self.send_json({"error": "Arquivo muito grande."}, status=413)
            return None

        try:
            body = self.rfile.read(length).decode("utf-8")
            return json.loads(body)
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json({"error": "JSON invalido."}, status=400)
            return None

    def send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        print(f"[Asval] {self.address_string()} - {format % args}")


def decode_image_payload(data, fallback_type):
    mime_type = fallback_type if fallback_type.startswith("image/") else "image/jpeg"
    payload = data

    if data.startswith("data:"):
        header, separator, payload = data.partition(",")
        if not separator or ";base64" not in header:
            raise ValueError("Data URL invalida.")
        mime_type = header[5:].split(";", 1)[0] or mime_type

    if not mime_type.startswith("image/"):
        raise ValueError("Tipo de arquivo invalido.")

    try:
        return base64.b64decode(payload, validate=True), mime_type
    except (ValueError, binascii.Error) as error:
        raise ValueError("Base64 invalido.") from error


def safe_asset_name(original_name, mime_type):
    suffix = Path(original_name).suffix.lower()
    if suffix not in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}:
        suffix = mimetypes.guess_extension(mime_type) or ".jpg"
    if suffix == ".jpe":
        suffix = ".jpg"

    stem = Path(original_name).stem or "produto"
    stem = re.sub(r"[^A-Za-z0-9._-]+", "-", stem).strip("._-")[:60] or "produto"
    unique = f"{int(time.time())}-{uuid.uuid4().hex[:10]}"
    return f"{unique}-{stem}{suffix}"


def write_json_atomic(path, data):
    temporary = path.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    temporary.replace(path)


def create_server():
    for port in range(8000, 8100):
        try:
            return ThreadingHTTPServer(("127.0.0.1", port), AsvalHandler), port
        except OSError:
            continue
    raise OSError("Nenhuma porta livre entre 8000 e 8099.")


def main():
    ASSETS_DIR.mkdir(exist_ok=True)
    server, port = create_server()
    url = f"http://127.0.0.1:{port}/"

    print("")
    print("Asval Atacadista rodando em:")
    print(url)
    print("")
    print("As alteracoes do modo Dev serao salvas em catalog.json.")
    print("As imagens adicionadas aos produtos serao copiadas para assets/.")
    print("Pressione Ctrl+C para parar.")
    print("")

    try:
        if os.environ.get("ASVAL_NO_BROWSER") != "1":
            webbrowser.open(url)
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor encerrado.")
    finally:
        server.server_close()


if __name__ == "__main__":
    try:
        main()
    except (OSError, socket.error) as error:
        print(f"Erro ao iniciar o site: {error}")
