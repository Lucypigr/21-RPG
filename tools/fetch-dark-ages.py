"""Retrieve only the pinned free game dependency, without saving a public copy."""
import hashlib
import io
import json
import sys
import urllib.request
import zipfile

PAGE = "https://hypnobius.itch.io/dark-ages-ui"
ARCHIVE = "a66df9c2af0e8867f55a12955a94aa790aef26c5ab85c8c61d8b8c6960bea360"


def read(url, post=False):
    request = urllib.request.Request(url, data=b"" if post else None,
                                     headers={"Referer": PAGE})
    with urllib.request.urlopen(request, timeout=25) as response:
        return response.read(1_000_000)


def fetch():
    # itch.io's free Download Now flow. Stop if the pinned version is no longer offered.
    download = json.loads(read(PAGE + "/download_url", True))["url"]
    if not download.startswith(PAGE + "/download/"):
        raise ValueError("unexpected download page")
    if b'data-upload_id="17979126"' not in read(download):
        raise ValueError("missing upload")
    url = json.loads(read(PAGE + "/file/17979126?source=game_download", True))["url"]
    if not url.startswith("https://"):
        raise ValueError("expected HTTPS")
    archive = read(url)
    if hashlib.sha256(archive).hexdigest() != ARCHIVE:
        raise ValueError("version mismatch")
    with zipfile.ZipFile(io.BytesIO(archive)) as pack:
        return pack.read("DarkAgesUi_v1.0/32x32-Tilesheet.png")


if __name__ == "__main__":
    try:
        sys.stdout.buffer.write(fetch())
    except Exception:
        sys.exit("Free v1.0 download unavailable. Set DARK_AGES_PNG per ASSET_CREDITS.md.")
