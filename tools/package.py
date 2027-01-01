"""Build the offline Mac download from the same files as GitHub Pages."""

import argparse
from pathlib import Path
import stat
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
NAME = "Yodha-World-Expedition"
ZIP = ROOT / (NAME + ".zip")
LAUNCHER = "Start Yodha.command"


def files():
    for name in ("index.html", "README.md", "ARTWORK.md", LAUNCHER, "serve.py"):
        yield ROOT / name
    for folder in ("assets", "data"):
        for path in sorted((ROOT / folder).rglob("*")):
            # The old, unlinked stylesheet is kept locally for design reference.
            if path == ROOT / "assets/voyage.css":
                continue
            if path.is_file() and not any(p.startswith(".") for p in path.relative_to(ROOT).parts):
                yield path


def entries():
    for path in files():
        name = NAME + "/" + path.relative_to(ROOT).as_posix()
        mode = stat.S_IFREG | (0o755 if path.name == LAUNCHER else 0o644)
        yield path, name, mode


def verify(archive):
    with ZipFile(archive) as package:
        if package.namelist() != [name for _, name, _ in entries()]:
            raise ValueError("Download file list differs from the website")
        for path, name, mode in entries():
            member = package.getinfo(name)
            if member.external_attr >> 16 != mode:
                raise ValueError(f"Wrong permissions on {name}")
            if package.read(member) != path.read_bytes():
                raise ValueError(f"Outdated file in download: {name}")
        print(f"Verified {len(package.filelist)} files in {ZIP.name}")


def build():
    # Use stable timestamps. Rebuilding unchanged sources produces the same ZIP.
    with TemporaryDirectory(dir=ROOT) as folder:
        archive = Path(folder) / ZIP.name
        with ZipFile(archive, "w") as package:
            for source, name, mode in entries():
                info = ZipInfo(name)
                info.create_system = 3
                info.external_attr = mode << 16
                package.writestr(info, source.read_bytes(), ZIP_DEFLATED, compresslevel=9)
        verify(archive)
        archive.replace(ZIP)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the current ZIP without rewriting it")
    if parser.parse_args().check:
        verify(ZIP)
    else:
        build()
