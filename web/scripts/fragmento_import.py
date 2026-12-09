#!/usr/bin/env python3
"""Načte z MCP produkčního fragmento.cz všechna data o nemovitostech (jen čtení)
a uloží je do web/src/data/fragmento/.

Spuštění (z kořene repa):  python3 -I web/scripts/fragmento_import.py
Potřebuje proměnnou FRAGMENTO_PROD_TOKEN (je v cloud prostředí „Fragmento“).
Volá jen čtecí nástroje: list_properties, get_property, list_codebooks, get_settings.
"""
import json, os, pathlib, ssl, urllib.request, datetime

URL = "https://www.fragmento.cz/api/mcp"
SITE = "https://www.fragmento.cz"
LOCALES = ["cs", "en", "de"]
OUT = pathlib.Path(__file__).resolve().parents[1] / "src" / "data" / "fragmento"
# Interní/testovací záznamy bez fotek a parametrů, pro hosty nepoužitelné.
SKIP = {"apartina-apt-9-test", "apartina-apt-8-3kk"}

ctx = ssl.create_default_context()
ca = os.path.expanduser("~/.ccr/ca-bundle.crt")
if os.path.exists(ca):
    ctx.load_verify_locations(ca)
opener = urllib.request.build_opener(urllib.request.HTTPSHandler(context=ctx), urllib.request.ProxyHandler())


def call(tool, args=None):
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
                       "params": {"name": tool, "arguments": args or {}}}).encode()
    req = urllib.request.Request(URL, data=body, headers={
        "Authorization": "Bearer " + os.environ["FRAGMENTO_PROD_TOKEN"],
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "MCP-Protocol-Version": "2025-06-18"})
    with opener.open(req, timeout=60) as r:
        res = json.loads(r.read())
    if "error" in res or res["result"].get("isError"):
        raise RuntimeError(f"{tool} {args}: {res}")
    return json.loads(res["result"]["content"][0]["text"])


def absolute(src):
    return src if not src or src.startswith("http") else SITE + src


def guest_view(pages):
    """Z page dat ve třech jazycích udělá jeden záznam pro šablonu (vše, co zajímá hosta)."""
    cs = pages["cs"]
    tr = lambda key: {l: pages[l].get(key) for l in LOCALES}
    imgs = []
    for i, im in enumerate(cs["images"]):
        imgs.append({"src": absolute(im["src"]), "width": im.get("width"), "height": im.get("height"),
                     "alt": {l: (pages[l]["images"][i].get("alt") if i < len(pages[l]["images"]) else None) for l in LOCALES}})
    loc_photos = [None if p is None else {**p, "src": absolute(p.get("src"))} for p in cs.get("localityPhotos") or []]
    return {
        "slug": cs["slug"],
        "public": cs["status"] != "HIDDEN",
        "status": cs["status"],               # stav prodeje podílů na fragmento.cz, ne obsazenost
        "isRented": cs["isRented"],
        "rentedOn": cs["rentedOn"],
        "links": {"booking": cs.get("bookingUrl"), "airbnb": cs.get("airbnbUrl"),
                  "website": cs.get("websiteUrl"), "video": cs.get("videoUrl"),
                  "fragmento": f"{SITE}/nemovitosti/{cs['slug']}/"},
        "translatedTo": cs.get("translatedTo"),
        "name": tr("name"), "title": tr("title"), "locationLabel": tr("locationLabel"), "quote": tr("quote"),
        "destination": {l: pages[l]["destination"] for l in LOCALES},
        "geo": {"name": cs["place"]["name"], "lat": cs["place"]["lat"], "lng": cs["place"]["lng"]} if cs.get("place") else None,
        "rooms": cs.get("rooms"), "bathrooms": cs.get("bathrooms"), "areaM2": cs.get("areaM2"),
        "terraceM2": cs.get("terraceM2"), "gardenM2": cs.get("gardenM2"), "maxGuests": cs.get("maxGuests"),
        "tags": {l: pages[l]["tags"] for l in LOCALES},
        "benefits": tr("benefits"),
        "description": tr("description"),     # odstavce, **tučně**, řádky "- " jsou odrážky
        "locality": tr("locality"),
        "localityPhotos": loc_photos,
        "rentalProof": tr("rentalProof"),
        "climate": cs.get("climate"),          # 12 měsíců: max teplota, srážky, slunce + zdroj
        "visitors": cs.get("visitors"),        # počty turistů v regionu + zdroj
        "photos": imgs,
        "siblings": [s["slug"] for s in cs.get("siblings") or []],
        "updatedAt": cs.get("updatedAt"),
    }


def main():
    raw = OUT / "raw"
    raw.mkdir(parents=True, exist_ok=True)
    listing = call("list_properties")
    (raw / "list_properties.json").write_text(json.dumps(listing, ensure_ascii=False, indent=1))
    for l in LOCALES:
        (raw / f"codebooks.{l}.json").write_text(json.dumps(call("list_codebooks", {"locale": l}), ensure_ascii=False, indent=1))
        (raw / f"settings.{l}.json").write_text(json.dumps(call("get_settings", {"locale": l}), ensure_ascii=False, indent=1))
    rentals = []
    for p in listing:
        pages = {}
        for l in LOCALES:
            d = call("get_property", {"slug": p["slug"], "locale": l})
            pages[l] = d["page"]  # jen veřejná data stránky; interní "editable" neukládáme
            (raw / "properties").mkdir(exist_ok=True)
            (raw / "properties" / f"{p['slug']}.{l}.json").write_text(json.dumps(d["page"], ensure_ascii=False, indent=1))
        if p["slug"] not in SKIP:
            rentals.append(guest_view(pages))
    out = {"source": URL, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
           "note": "Generováno web/scripts/fragmento_import.py. Neupravovat ručně.", "properties": rentals}
    (OUT / "rentals.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"{len(rentals)} nemovitostí -> {OUT / 'rentals.json'}")


if __name__ == "__main__":
    main()
