#!/usr/bin/env python3
"""Mirror the registered downloads from a local Corridora integrations checkout."""

import argparse
from pathlib import Path
import re


GUIDES = {
    "node-express": "ai/node-express.md",
    "python-fastapi": "ai/python-fastapi.md",
    "wordpress-php-apache": "integrations/wordpress-php-apache/README.md",
}
DOWNLOADS = (
    "lib/collection.py",
    "lib/collector-releases.json",
    "node-express/setup.sh",
    "node-express/env.example",
    "node-express/agent/preload.cjs",
    "node-express/agent/package.json",
    "node-express/agent/package-lock.json",
    "python-fastapi/setup.sh",
    "python-fastapi/env.example",
    "python-fastapi/agent/sitecustomize.py",
    "python-fastapi/agent/requirements.txt",
    "wordpress-php-apache/setup.sh",
    "wordpress-php-apache/env.example",
    "wordpress-php-apache/agent/bootstrap.php",
    "wordpress-php-apache/agent/composer.json",
    "wordpress-php-apache/agent/composer.lock",
)


def check_path(path, root, *, must_exist):
    for part in (path, *path.parents):
        if part.is_symlink():
            raise ValueError(f"Symbolic links are not supported: {path}")
        if part == root:
            break
    if not path.is_relative_to(root) or (must_exist and not path.is_file()):
        raise ValueError(f"Expected a file beneath {root}: {path}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Local integrations checkout")
    parser.add_argument("--write", action="store_true", help="Copy reviewed file changes")
    args = parser.parse_args()
    source = args.source.resolve(strict=True)
    docs = Path(__file__).resolve().parents[2] / "docs" / "corridora"
    mappings = [(f"{example}/README.md", path) for example, path in GUIDES.items()]
    mappings.extend((path, f"integrations/{path}") for path in DOWNLOADS)
    differences = []
    for name, target in mappings:
        incoming, current = source / name, docs / target
        check_path(incoming, source, must_exist=True)
        check_path(current, docs, must_exist=False)
        new_content = incoming.read_bytes()
        if name.endswith("/README.md"):
            hrefs = re.findall(r"\]\(([^\s)]+)\)", new_content.decode())
            if any(not href.startswith(("https://", "http://", "mailto:", "#")) for href in hrefs):
                parser.error(f"{name} must use portable public links")
        if not current.is_file() or current.read_bytes() != new_content:
            differences.append((current, new_content))
    for path, content in differences:
        print(path.relative_to(docs))
        if args.write:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
    if differences and not args.write:
        raise SystemExit(1)
    print(f"Checked {len(mappings)} registered integration files")


if __name__ == "__main__":
    main()
