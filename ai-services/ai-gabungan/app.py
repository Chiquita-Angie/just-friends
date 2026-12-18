# Satu server untuk ketiga layanan AI Just Friends (hemat: hanya butuh 1 layanan gratis).
# Setiap layanan tetap berjalan seperti biasa, hanya dipasang di awalan berbeda:
#   /rec   -> rekomendasi varian      (sebelumnya :8001)
#   /bulk  -> bulk order              (sebelumnya :8002)
#   /cek   -> pemeriksa pesanan       (sebelumnya :8003)
import importlib.util
import os
import sys

from fastapi import FastAPI

BASE = os.path.dirname(os.path.abspath(__file__))


def muat(folder, berkas, nama_unik):
    """Muat app FastAPI dari satu folder layanan dengan nama modul unik (hindari tabrakan api.py)."""
    lokasi = os.path.join(BASE, folder)
    sys.path.insert(0, lokasi)
    spec = importlib.util.spec_from_file_location(nama_unik, os.path.join(lokasi, berkas))
    modul = importlib.util.module_from_spec(spec)
    sys.modules[nama_unik] = modul
    spec.loader.exec_module(modul)
    return modul.app


app = FastAPI(title="Just Friends AI", docs_url=None, redoc_url=None)

app.mount("/rec", muat("rec", "api.py", "svc_rekomendasi"))
app.mount("/bulk", muat("bulk", "main.py", "svc_bulk"))
app.mount("/cek", muat("cek", "api.py", "svc_cek"))


@app.get("/")
def beranda():
    return {"status": "ok", "layanan": ["rec", "bulk", "cek"]}
