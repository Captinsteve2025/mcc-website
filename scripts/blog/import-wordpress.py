#!/usr/bin/env python3
"""Import MCC's published WordPress posts and copy their public media.

Run with Python 3, lxml and Pillow installed. Keep the WordPress export and
the download cache outside the repository.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html import escape
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import quote, unquote, urljoin, urlsplit, urlunsplit

from lxml import etree, html
from PIL import Image, ImageChops, ImageOps, ImageStat

SITE = "https://www.mycaribbeancharters.com"
HOSTS = {"www.mycaribbeancharters.com", "mycaribbeancharters.com"}
ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "src/content/blog"
MEDIA = ROOT / "public/images/charter-blog"
NS = {
    "wp": "http://wordpress.org/export/1.2/",
    "content": "http://purl.org/rss/1.0/modules/content/",
    "dc": "http://purl.org/dc/elements/1.1/",
}
DEMO_POSTS = {
    "jay-ellis-proves-one-suit-can-work-four-different-ways",
    "our-pick-of-the-coolest-denim-jackets-this-season",
    "10-designer-buys-that-are-worth-the-investment",
}
TAGS = set("""
    a abbr address article aside b blockquote br caption cite code dd del
    details div dl dt em figcaption figure h2 h3 h4 h5 h6 hr i img li mark
    ol p pre q s section small span strong sub summary sup table tbody td th
    thead tfoot tr u ul
""".split())
ATTRS = {"a": {"href", "rel"}, "img": {"src", "alt", "width", "height", "loading", "decoding"},
         "ol": {"start"}, "td": {"colspan", "rowspan"}, "th": {"scope", "colspan", "rowspan"}}


def field(item, name):
    return (item.findtext(name, namespaces=NS) or "").strip()


def metadata(item):
    return {field(node, "wp:meta_key"): field(node, "wp:meta_value")
            for node in item.findall("wp:postmeta", NS)}


def url(value, source=SITE):
    absolute = urlsplit(urljoin(source, value.strip()))
    if absolute.scheme in {"http", "https"} and absolute.hostname and absolute.username is None:
        return urlunsplit((absolute.scheme, absolute.netloc,
                          quote(unquote(absolute.path), safe="/:@!$&'()*+,;=-._~"),
                          absolute.query, absolute.fragment))
    return ""


def image_url(value, source=SITE):
    absolute = url(value, source)
    return absolute.split("#", 1)[0] if absolute else ""


def local_upload(value):
    parsed = urlsplit(value)
    return parsed.hostname in HOSTS and parsed.path.startswith("/wp-content/uploads/")


def image_key(value):
    return unquote(urlsplit(value).path) if local_upload(value) else value


def cached_get(source, cache, kind):
    key = sha256(source.encode()).hexdigest()
    path = cache / (kind + "-" + key)
    if path.is_file():
        return path.read_bytes()
    command = ["curl", "--fail", "--silent", "--show-error", "--location",
               "--max-redirs", "4", "--max-time", "18", "--max-filesize", "30000000", source]
    result = subprocess.run(command, capture_output=True, check=False)
    if result.returncode or not result.stdout:
        return b""
    if kind == "page" and b"</head>" not in result.stdout.lower():
        return b""
    path.write_bytes(result.stdout)
    return result.stdout


def read_live(source, cache):
    response = cached_get(source, cache, "page")
    if not response:
        return {}
    document = html.fromstring(response)
    head = document.find("head")
    if head is None or not head.findtext("title"):
        return {}
    fields = {key.lower(): element.get("content", "").strip()
              for element in head.iter("meta")
              if (key := element.get("name") or element.get("property"))}
    canonicals = head.xpath('link[@rel="canonical"]/@href')
    return {
        "title": head.findtext("title").strip(),
        "canonical": canonicals[0] if canonicals else "",
        "description": fields.get("description", ""),
        "robots": fields.get("robots", ""),
        "ogTitle": fields.get("og:title", ""),
        "ogDescription": fields.get("og:description", ""),
        "ogImage": fields.get("og:image", ""),
        "ogImageAlt": fields.get("og:image:alt", ""),
        "twitterTitle": fields.get("twitter:title", ""),
        "twitterDescription": fields.get("twitter:description", ""),
        "twitterImage": fields.get("twitter:image", ""),
    }


def copy_image(source, cache):
    path_hash = sha256(image_key(source).encode()).hexdigest()[:20]
    pathname = f"{path_hash}.webp"
    target = MEDIA / pathname
    try:
        if not target.exists():
            with Image.open(BytesIO(cached_get(source, cache, "media"))) as original:
                picture = ImageOps.exif_transpose(original)
                picture.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
                if picture.mode not in {"RGB", "RGBA"}:
                    picture = picture.convert("RGBA" if "transparency" in picture.info else "RGB")
                buffer = BytesIO()
                if getattr(original, "is_animated", False):
                    pathname = f"{path_hash}.{original.format.lower()}"
                    target = MEDIA / pathname
                    target.write_bytes(cached_get(source, cache, "media"))
                else:
                    picture.save(buffer, "WEBP", quality=83, method=3)
                    target.write_bytes(buffer.getvalue())
        with Image.open(target) as image:
            return {"src": f"/images/charter-blog/{pathname}", "width": image.width, "height": image.height}
    except (ValueError, OSError, Image.DecompressionBombError):
        return None


def plain(text):
    return " ".join(text.split())


def description_from_body(body):
    text = plain(body.text_content())
    if len(text) <= 158:
        return text
    return text[:155].rsplit(" ", 1)[0].rstrip(",;:") + "…"


def expand_caption(match):
    attrs, picture, caption = match.groups()
    anchor = re.search(r'\bid="([a-zA-Z0-9_-]+)"', attrs)
    identifier = f' id="{anchor[1]}"' if anchor else ""
    return f"<figure{identifier}>{picture}<figcaption>{caption.strip()}</figcaption></figure>"


def safe_body(body, source, routes, images, alt_text):
    for element in reversed(list(body.iterdescendants())):
        tag = element.tag
        if not isinstance(tag, str):
            element.drop_tree()
            continue
        if tag in {"script", "style", "form", "input", "object", "embed", "iframe", "svg",
                   "link", "meta", "base", "template", "noscript", "button"}:
            if tag == "iframe":
                embed = url(element.get("src", ""), source)
                if embed and element.get("src"):
                    element.tag = "a"
                    element.attrib.clear()
                    element.set("href", embed)
                    element.text = "Watch the video"
                    continue
            element.drop_tree()
            continue
        original = dict(element.attrib)
        element.attrib.clear()
        if tag == "h1":
            element.tag = tag = "h2"
        if tag not in TAGS:
            element.drop_tag()
            continue
        for name in (ATTRS.get(tag, set()) - {"src", "href", "rel"}):
            if name in original:
                element.set(name, original[name])
        if original.get("id") and not re.search(r"\s", original["id"]):
            element.set("id", original["id"])
        if tag == "a":
            href = original.get("href", "").strip()
            target = url(href, source) if href else ""
            if href.startswith("#") or href.lower().startswith(("mailto:", "tel:")):
                target = href
            elif target:
                parsed = urlsplit(target)
                if (asset := images.get(image_key(target))):
                    target = asset["src"]
                elif parsed.hostname in HOSTS and parsed.path.strip("/") in routes:
                    target = urlunsplit(("", "", parsed.path.rstrip("/") or "/", parsed.query, parsed.fragment))
            if target:
                element.set("href", target)
                rel = " ".join(word for word in original.get("rel", "").split()
                               if word in {"nofollow", "sponsored", "ugc"})
                if rel:
                    element.set("rel", rel)
            else:
                element.drop_tag()
        elif tag == "img":
            original_url = image_url(original.get("src", "") or original.get("data-src", ""), source)
            if not original_url:
                element.drop_tree()
                continue
            key = image_key(original_url)
            asset = images.get(key)
            alt = original.get("alt") or alt_text.get(key, "")
            if not asset and local_upload(original_url):
                # Leave surrounding captions and text in place when WordPress
                # no longer serves the photograph.
                element.drop_tree()
                continue
            element.set("src", asset["src"] if asset else original_url)
            element.set("alt", alt)
            element.set("loading", "lazy")
            element.set("decoding", "async")
            if asset:
                element.set("width", str(asset["width"]))
                element.set("height", str(asset["height"]))
        elif tag == "span" and not element.attrib:
            element.drop_tag()
    markup = escape(body.text or "") + "".join(
        html.tostring(child, encoding="unicode") for child in body
    )
    return markup.strip()


def remove_repeated_cover(body, featured, images, source):
    first = next(body.iter("img"), None)
    if first is None or first.xpath('ancestor::a | ancestor::figure[figcaption] | preceding::text()[normalize-space()]'):
        return ""
    inline_url = image_url(first.get("src", ""), source)
    inline = images.get(image_key(inline_url))
    if not inline or not featured["src"].startswith("/images/charter-blog/"):
        return ""
    first_path = ROOT / "public" / inline["src"].lstrip("/")
    cover_path = ROOT / "public" / featured["src"].lstrip("/")
    with Image.open(first_path) as first_photo, Image.open(cover_path) as cover_photo:
        ratio = (first_photo.width / first_photo.height) / (cover_photo.width / cover_photo.height)
        if not 0.97 <= ratio <= 1.03:
            return ""
        first_preview = first_photo.convert("RGB").resize((24, 24), Image.Resampling.LANCZOS)
        cover_preview = cover_photo.convert("RGB").resize((24, 24), Image.Resampling.LANCZOS)
        if max(ImageStat.Stat(ImageChops.difference(first_preview, cover_preview)).mean) > 7:
            return ""
    alt = first.get("alt", "")
    first.drop_tree()
    return alt


def card_image(asset):
    source = asset["src"]
    if not source.startswith("/images/charter-blog/") or not source.endswith(".webp"):
        return source
    original = ROOT / "public" / source.lstrip("/")
    target = original.with_stem(original.stem + "-card")
    if not target.exists():
        with Image.open(original) as photo:
            photo.thumbnail((800, 800), Image.Resampling.LANCZOS)
            photo.save(target, "WEBP", quality=80, method=3)
    return source.removesuffix(".webp") + "-card.webp"


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--workers", type=int, default=6)
    args = parser.parse_args()
    for path in (CONTENT, MEDIA, args.cache):
        path.mkdir(parents=True, exist_ok=True)

    channel = etree.parse(str(args.export), etree.XMLParser(resolve_entities=False, no_network=True)).find("channel")
    items = channel.findall("item")
    authors = {field(author, "wp:author_login"): field(author, "wp:author_display_name")
               for author in channel.findall("wp:author", NS)}
    attachments = {}
    alt_text = {}
    for item in items:
        if field(item, "wp:post_type") == "attachment":
            source = image_url(field(item, "wp:attachment_url"))
            alt = metadata(item).get("_wp_attachment_image_alt", "")
            attachments[field(item, "wp:post_id")] = (source, alt)
            if alt:
                alt_text[image_key(source)] = alt

    posts = [item for item in items if field(item, "wp:post_type") == "post"
             and field(item, "wp:status") == "publish"
             and field(item, "wp:post_name") not in DEMO_POSTS]
    posts.sort(key=lambda item: field(item, "wp:post_date"), reverse=True)
    existing_routes = {str(path.parent.relative_to(ROOT / "src/app"))
                       for path in (ROOT / "src/app").rglob("page.*")
                       if not any(part.startswith(("[", "(", "_"))
                                  for part in path.parent.relative_to(ROOT / "src/app").parts)}
    routes = existing_routes | {"charter-yacht-blog", "."} | {field(item, "wp:post_name") for item in posts}
    bodies = {}
    sources = {field(item, "wp:post_name"): url(field(item, "link")) for item in posts}
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        live = dict(zip(sources, pool.map(lambda source: read_live(source, args.cache), sources.values())))
        archive = read_live(SITE + "/charter-yacht-blog/", args.cache)
        print(f"Read live SEO metadata for {sum(bool(value) for value in live.values())}/{len(posts)} posts", flush=True)
        assets = {}
        for item in posts:
            slug = field(item, "wp:post_name")
            source = sources[slug]
            raw = field(item, "content:encoded")
            raw = re.sub(
                r"\[caption([^\]]*)\]\s*((?:<a\b[^>]*>\s*)?<img\b[^>]*>\s*(?:</a>)?)(.*?)\[/caption\]",
                expand_caption, raw, flags=re.S | re.I,
            )
            # WordPress applies wpautop at render time. Preserve blank-line breaks
            # between inline text without overriding explicit content blocks.
            raw = re.sub(r"(?<=[\w.!?])\n\s*\n(?=[\w“‘])", "<br><br>", raw)
            body = html.fragment_fromstring(raw, create_parent="div")
            bodies[slug] = body
            meta = metadata(item)
            featured = attachments[meta["_thumbnail_id"]][0]
            referenced = [featured, live[slug].get("ogImage"), live[slug].get("twitterImage")]
            if slug not in existing_routes:
                referenced.extend(img.get("src") or img.get("data-src") for img in body.iter("img"))
                referenced.extend(a.get("href") for a in body.iter("a")
                                  if local_upload(url(a.get("href", ""), source))
                                  and re.search(r"\.(?:avif|gif|jpe?g|png|webp)$", urlsplit(a.get("href", "")).path, re.I))
            for value in filter(None, referenced):
                asset = image_url(value, source)
                if local_upload(asset) or (asset and urlsplit(asset).hostname == "images.unsplash.com"):
                    key = image_key(asset)
                    preferred = urlunsplit(("https", "www.mycaribbeancharters.com", urlsplit(asset).path, "", "")) if local_upload(asset) else asset
                    assets.setdefault(key, preferred)
        print(f"Copying {len(assets)} referenced images", flush=True)
        images = dict(zip(assets, pool.map(lambda source: copy_image(source, args.cache), assets.values())))

    # The current media library retains the original files for these stale
    # generated URLs. Other unavailable URLs need the original media backup.
    replacements = {
        "/wp-content/uploads/2026/02/9826brochure1-e1771515121516.jpg": "/wp-content/uploads/2025/10/9826brochure1.jpg",
        "/wp-content/uploads/2025/12/9826brochure1-1.jpg": "/wp-content/uploads/2025/10/9826brochure1.jpg",
        **{f"/wp-content/uploads/2025/06/{name}.webp.avif": f"/wp-content/uploads/2025/06/{name}.webp.webp"
           for name in ("d938ed6c-112c-4e52-aa14-e2ed325493ed", "094ac32c-83e0-496d-8062-4bde7f4eb671")},
    }
    recovered = {}
    for missing_key, original_path in replacements.items():
        if missing_key in images and not images[missing_key]:
            replacement = images.get(original_path) or copy_image(SITE + original_path, args.cache)
            if replacement:
                images[missing_key] = replacement
                recovered[assets[missing_key]] = SITE + original_path

    # WordPress stores the same rendered photo under multiple filenames.
    # Keep one copy when the converted files are byte-for-byte identical.
    digests = {}
    for key, asset in sorted(images.items()):
        if not asset:
            continue
        path = ROOT / "public" / asset["src"].lstrip("/")
        digest = sha256(path.read_bytes()).digest()
        canonical_asset = digests.setdefault(digest, asset)
        images[key] = canonical_asset
    referenced_files = {asset["src"].rsplit("/", 1)[1] for asset in images.values() if asset}
    # Remove only converted files named by an image in this import.
    for source in {*assets.values(), *recovered.values()}:
        stem = sha256(image_key(source).encode()).hexdigest()[:20]
        for candidate in MEDIA.glob(stem + ".*"):
            if candidate.name not in referenced_files:
                candidate.unlink()

    archive.setdefault("title", "")
    index = []
    for item in posts:
        slug = field(item, "wp:post_name")
        source = sources[slug]
        post = live[slug]
        meta = metadata(item)
        featured, alt = attachments[meta["_thumbnail_id"]]
        asset = images.get(image_key(featured)) or {"src": featured}
        title = plain(field(item, "title"))
        author = authors.get(field(item, "dc:creator"), "")
        if not author or "@" in author or author == "mycaribbeancharters_admin":
            author = "My Caribbean Charters"
        body = bodies[slug]
        if slug not in existing_routes:
            repeated_alt = remove_repeated_cover(body, asset, images, source)
            alt = alt or repeated_alt
        summary = description_from_body(body)
        date = field(item, "wp:post_date")
        robots = set(re.split(r"[,\s]+", post.get("robots", "").lower()))
        # WordPress serializes explicit Rank Math robot settings as PHP arrays.
        robots.update(re.findall(r'"([^"]+)"', meta.get("rank_math_robots", "")))
        record = {
            "slug": slug, "title": title, "date": date[:10],
            "author": author, "summary": summary,
            "image": {**asset, "alt": alt}, "cardImage": card_image(asset),
            "existingRoute": slug in existing_routes,
        }
        index.append(record)
        if slug in existing_routes:
            continue
        description = post.get("description") or meta.get("rank_math_description") or summary
        def social_image(name, fallback):
            value = image_url(post.get(name) or fallback, source)
            copied = images.get(image_key(value))
            return copied["src"] if copied else value
        seo = {
            **post, "title": post.get("title") or meta.get("rank_math_title") or title,
            "canonical": url(post.get("canonical") or source, source), "description": plain(description),
            "ogImage": social_image("ogImage", featured),
            "twitterImage": social_image("twitterImage", post.get("ogImage") or featured),
            "robots": sorted(robots - {""}),
        }
        write_json(CONTENT / f"{slug}.json", {
            **record, "seo": seo,
            "published": field(item, "wp:post_date_gmt").replace(" ", "T") + "Z",
            "modified": field(item, "wp:post_modified_gmt").replace(" ", "T") + "Z",
            "categories": [plain(cat.text or "") for cat in item.findall("category")
                           if cat.get("domain") == "category"],
            "tags": [plain(cat.text or "") for cat in item.findall("category")
                     if cat.get("domain") == "post_tag"],
            "body": safe_body(body, source, routes, images, alt_text),
        })
    write_json(CONTENT / "_index.json", {"seo": archive, "articles": index})
    missing = [source for key, source in assets.items() if not images[key]]
    write_json(args.cache / "report.json", {
        "published": len(posts), "existingRoutes": [post["slug"] for post in index if post["existingRoute"]],
        "liveMetadataUnavailable": [slug for slug, values in live.items() if not values],
        "archiveMetadataAvailable": bool(archive.get("title")),
        "missingImages": missing, "recoveredImages": recovered, "mediaCopied": len(images) - len(missing),
    })
    write_json(ROOT / "docs/migration/charter-blog-media.json", {
        "source": SITE, "assets": [
            {"source": source, "file": images[key]["src"] if images[key] else None,
             **({"recoveredFrom": recovered[source]} if source in recovered else {})}
            for key, source in assets.items()
        ],
    })
    print(f"Indexed {len(index)} posts and copied {len(referenced_files)} unique images; {len(missing)} unavailable", flush=True)


if __name__ == "__main__":
    main()
