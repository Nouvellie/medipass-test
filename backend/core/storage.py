import fcntl
import json
import os
import tempfile
from pathlib import Path
from typing import Callable
from django.conf import settings


def ensure_data_file() -> Path:
    # Verifica que exista el directorio y el archivo JSON base; si no, lo inicializa vacío
    path = Path(settings.DATA_FILE_PATH)
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        path.write_text("[]", encoding="utf-8")
    return path


def read_licenses() -> list[dict]:
    # Lee todas las licencias aplicando un bloqueo compartido para evitar lecturas inconsistentes
    path = ensure_data_file()
    with path.open("r", encoding="utf-8") as file_obj:
        fcntl.flock(file_obj.fileno(), fcntl.LOCK_SH)
        try:
            return json.load(file_obj)
        finally:
            fcntl.flock(file_obj.fileno(), fcntl.LOCK_UN)


def append_license(build_record_fn: Callable[[list[dict]], dict]) -> dict:
    # Bloquea el archivo de forma exclusiva, calcula el nuevo registro y escribe atómicamente
    path = ensure_data_file()
    with path.open("r+", encoding="utf-8") as file_obj:
        fcntl.flock(file_obj.fileno(), fcntl.LOCK_EX)
        try:
            licenses = json.load(file_obj)
            new_license = build_record_fn(licenses)
            licenses.append(new_license)

            # Escritura en archivo temporal y reemplazo atómico para prevenir corrupción de datos
            fd, temp_path = tempfile.mkstemp(dir=path.parent, suffix=".tmp")
            with os.fdopen(fd, "w", encoding="utf-8") as temp_file:
                json.dump(licenses, temp_file, ensure_ascii=False, indent=2)
            os.replace(temp_path, path)
            return new_license
        finally:
            fcntl.flock(file_obj.fileno(), fcntl.LOCK_UN)