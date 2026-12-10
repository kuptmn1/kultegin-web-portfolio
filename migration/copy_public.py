"""Copy only byte-verified, already-public static assets from fixed origins."""
import base64
import io
import tarfile
import concurrent.futures as cf
import hashlib
import html
import json
import pathlib
import re
import shutil
import sys
import subprocess
import tempfile
import urllib.parse
import urllib.request

root = pathlib.Path(sys.argv[1])
labels = {
    "arto-catalog": ("arto-b2b-catalog", "АРТО", "Оптовый 3D-каталог"),
    "burana-journey": ("burana-mall-journey", "Burana Mall", "Виртуальная экскурсия"),
    "hero-million": ("put-geroya-pervyi-million", "Путь героя", "Первый миллион"),
    "hero-winter": ("put-geroya-zimniy-sklad", "Путь героя", "Зимний склад"),
}
override = pathlib.Path("migration/hero-million-overrides.b64")
if override.is_file():
    payload = base64.b64decode(override.read_bytes(), validate=True)
    if hashlib.sha256(payload).hexdigest() != "b17f3787d792016093f188d93d8c393f24c4bcaed7a0d3cd9115f2bdae4a2255":
        raise ValueError("Unexpected game archive")
    expected = {"energy.js", "face-data.js", "index.html", "play.html", "prototype.html"}
    dest = root / "hero-million"
    dest.mkdir(exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as archive:
        members = archive.getmembers()
        if {m.name for m in members} != expected or any(not m.isfile() for m in members):
            raise ValueError("Unexpected game archive paths")
        for member in members:
            (dest / member.name).write_bytes(archive.extractfile(member).read())
cards = []
for key, (slug, title, subtitle) in labels.items():
    manifest_path = pathlib.Path("migration") / (key + ".json")
    if not manifest_path.is_file():
        continue
    manifest = json.loads(manifest_path.read_text())
    origin = f"https://{slug}.kuptmn.chatgpt.site/"
    if manifest["origin"] != origin or manifest["app"] != key:
        raise ValueError("Unexpected origin")
    def copy_public(item):
        p = pathlib.PurePosixPath(item["p"])
        if p.is_absolute() or not p.parts or any(v.startswith(".") for v in p.parts):
            raise ValueError("Unsafe path")
        if not re.fullmatch(r"[0-9a-f]{64}", item["h"]) or not 0 < item["s"] < 100_000_000:
            raise ValueError("Invalid inventory entry")
        original = root / key / p
        if original.is_file():
            data = original.read_bytes()
            if len(data) == item["s"] and hashlib.sha256(data).hexdigest() == item["h"]:
                return None
        rel = urllib.parse.quote(str(p), safe="/")
        candidates = [origin+rel] + ([origin] if p.as_posix() == "index.html" else [])
        for url in candidates:
            try:
                with urllib.request.urlopen(url, timeout=7) as response:
                    if urllib.parse.urlsplit(response.geturl()).hostname != urllib.parse.urlsplit(origin).hostname:
                        continue
                    data = response.read(item["s"] + 1)
                if len(data) == item["s"] and hashlib.sha256(data).hexdigest() == item["h"]:
                    dest = root / key / p
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    dest.write_bytes(data)
                    return None
            except Exception:
                continue
        return str(p)
    with cf.ThreadPoolExecutor(max_workers=10) as pool:
        results = list(pool.map(copy_public, manifest["files"]))
    failures = [p for p in results if p]
    if failures or not (root / key / "index.html").is_file():
        print(f"::{ 'warning' }::{key} not published: {len(failures)} asset mismatches. {', '.join(failures[:5])}")
        shutil.rmtree(root / key, ignore_errors=True)
        continue
    if key == "hero-winter":
        index = root / key / "index.html"
        index.write_text(index.read_text().replace(origin, "https://kuptmn1.github.io/kultegin-web-portfolio/hero-winter/"))
    url = f"{key}/prototype.html" if key == "hero-million" else f"{key}/"
    cards.append(f'<a href="{url}">{html.escape(title)}<span>{html.escape(subtitle)}</span></a>')
    print(f"Verified {key}: {len(results)} files")
kicb = pathlib.Path("migration/kicb-pages.b64")
if kicb.is_file():
    try:
        media_source = base64.b64decode(kicb.read_bytes(), validate=True)
        if hashlib.sha256(media_source).hexdigest() != "082ea244d9b658ef2b5197462a46f4e41ff3ec00951cda429b15bb8faba1bde1":
            raise ValueError("Unexpected KICB source archive")
        with tempfile.TemporaryDirectory() as scratch:
            with tarfile.open(fileobj=io.BytesIO(media_source), mode="r:gz") as archive:
                archive.extractall(scratch, filter="data")
            builder = pathlib.Path(scratch) / "kicb-pages" / "build.py"
            subprocess.run([sys.executable, str(builder), str((root / "kicb").resolve())], check=True, timeout=325)
        cards.append('<a href="kicb/">KICB<span>Интерактивное коммерческое предложение</span></a>')
        print("Verified KICB static build")
    except Exception as e:
        shutil.rmtree(root / "kicb", ignore_errors=True)
        print(f"::warning::KICB not published: {e}")
index = root / "index.html"
index.write_text(index.read_text().replace("</main>", "".join(cards) + "</main>"))
if not cards:
    print("::warning::No new static projects matched; existing public portfolio retained.")
