"""Uji endpoint FastAPI recommender, terutama sinkron harga & ketersediaan dari database (harga_terkini).
Jalankan: pytest -q
"""
import os

os.environ["JF_USE_LLM"] = "0"          # uji tanpa memanggil Gemini
os.environ["INTERNAL_API_KEY"] = "kunci-uji"

from fastapi.testclient import TestClient

import api

client = TestClient(api.app, headers={"X-API-Key": "kunci-uji"})


def ambil(body):
    r = client.post("/api/recommend-variant", json=body)
    assert r.status_code == 200, r.text
    return r.json()["rekomendasi"]


def test_tanpa_kunci_ditolak():
    assert TestClient(api.app).post("/api/recommend-variant", json={"jumlah_orang": 3}).status_code == 401


def test_tanpa_harga_terkini_pakai_variants_json():
    rek = ambil({"jumlah_orang": 5, "preferensi_rasa": "manis segar"})
    assert rek and all(r["harga"] > 0 for r in rek)


def test_harga_terkini_dipakai():
    rek = ambil({"jumlah_orang": 5, "preferensi_rasa": "manis segar",
                 "harga_terkini": {"mangga": 12345, "melon": 13579}})
    harga = {r["id"]: r["harga"] for r in rek}
    assert harga.get("mangga") == 12345 or harga.get("melon") == 13579


def test_varian_habis_tidak_direkomendasikan():
    rek = ambil({"jumlah_orang": 5, "preferensi_rasa": "creamy",
                 "harga_terkini": {"mangga": 11000, "melon": 11000}})
    assert {r["id"] for r in rek} <= {"mangga", "melon"}


def test_id_strip_dari_website_dikenali():
    rek = ambil({"jumlah_orang": 5, "preferensi_rasa": "",
                 "harga_terkini": {"pinky-mango": 15000, "buah-naga": 9000}})
    assert {r["id"] for r in rek} <= {"pink_mango", "buah_naga"} and rek
    assert all(r["harga"] == (9000 if r["id"] == "buah_naga" else 15000) for r in rek)
