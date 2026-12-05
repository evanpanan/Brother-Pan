#!/usr/bin/env python3
"""Save a Freesound CC0 preview and its source record for video production."""

import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

PAGE = re.compile(r"/people/[^/]+/sounds/(\d+)/?")
LICENSE = re.compile(r'href=["\']https?://creativecommons\.org/publicdomain/zero/1\.0/?["\']')
LIMIT = 12 * 1024 * 1024


class SameHost(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not matches_host(newurl, urlsplit(req.full_url).hostname):
            raise ValueError("Unexpected redirect from Freesound")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def matches_host(url, host):
    parts = urlsplit(url)
    return parts.scheme == "https" and parts.netloc == host


def fetch(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0 Brother-Pan-Foley"})
    with build_opener(SameHost()).open(request, timeout=20) as response:
        data = response.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise ValueError("Preview exceeds the download size limit")
    return data


def read_meta(page, key):
    match = re.search(rf'<meta\s+property="{re.escape(key)}"\s+content="([^"]*)"', page)
    return html.unescape(match[1]) if match else ""


def acquire(source, out):
    if not matches_host(source, "freesound.org"):
        raise ValueError("Use an HTTPS freesound.org sound page")
    match = PAGE.fullmatch(urlsplit(source).path)
    if not match:
        raise ValueError("Use a Freesound sound page, including its author and sound ID")
    sound_id = match[1]
    page = fetch(source).decode("utf-8", errors="replace")
    if not LICENSE.search(page):
        raise ValueError(f"CC0 could not be verified for sound {sound_id}")
    preview = re.search(
        rf"https://cdn\.freesound\.org/previews/\d+/{sound_id}_\d+-hq\.mp3",
        page,
    )
    if not preview:
        raise ValueError(f"No public high-quality MP3 preview found for sound {sound_id}")
    data = fetch(preview[0])
    if not (data.startswith(b"ID3") or data[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2")):
        raise ValueError("The preview response is not an MP3")
    out.mkdir(parents=True, exist_ok=True)
    name = f"fs-{sound_id}"
    metadata = {
        "id": sound_id,
        "title": read_meta(page, "og:audio:title"),
        "author": read_meta(page, "og:audio:artist"),
        "license": "CC0-1.0",
        "source": source,
        "preview": preview[0],
    }
    (out / f"{name}.mp3").write_bytes(data)
    (out / f"{name}.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n")
    print(f"{name}  {metadata['title']}  {metadata['author']}  CC0-1.0")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", help="The selected Freesound sound page")
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    try:
        acquire(args.source, args.out)
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
