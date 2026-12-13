"""Stage only known extension resources and build the Safari bundle."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

TOOLS = Path(__file__).resolve().parent
PROJECT = TOOLS.parent / "Safari"
CHROME = Path.home() / "Library/Application Support/Google/Chrome"
ID = "ammjkodgmmoknidbanneddgankgfejfh"
EXPECTED = json.loads((TOOLS / "upstream.json").read_text())


def installed():
    return next((p for p in CHROME.glob("*/Extensions/" + ID + "/3.1.27_*")
                 if (p / "manifest.json").is_file()), None)


def stage(read, dest):
    for name, digest in EXPECTED.items():
        data = read(name)
        if hashlib.sha256(data).hexdigest() != digest:
            raise SystemExit("Unexpected 7TV resource: " + name + ". Use official version 3.1.27.")
        output = dest / name
        output.parent.mkdir(exist_ok=True, parents=True)
        output.write_bytes(data)
    for name in ("manifest.json", "bridge.js", "status.html", "status.js"):
        shutil.copyfile(TOOLS / name, dest / name)
    subprocess.run(["node", str(TOOLS / "bundle.cjs")], cwd=dest, check=True)
    for name in ("chat.js", "bridge.js", "status.js", "worker.js"):
        subprocess.run(["node", "--check", name], cwd=dest, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", type=Path, help="Unpacked 7TV 3.1.27 directory or ZIP")
    source = parser.parse_args().source or installed()
    if not source or not source.exists():
        raise SystemExit("Install 7TV 3.1.27 in Chrome or supply its unpacked directory or ZIP. See README.")
    target = PROJECT / "Web"
    if target.is_symlink() or (target.exists() and not (target / "chat.js").is_file()):
        raise SystemExit("Unexpected Web folder. Move it aside before generating resources.")
    with tempfile.TemporaryDirectory(dir=PROJECT) as tmp:
        dest = Path(tmp) / "Web"
        dest.mkdir()
        if source.is_dir():
            stage(lambda name: (source / name).read_bytes(), dest)
        else:
            with zipfile.ZipFile(source) as archive:
                stage(archive.read, dest)
        backup = Path(tmp) / "previous"
        if target.exists():
            target.rename(backup)
        try:
            dest.rename(target)
        except OSError:
            if backup.exists():
                backup.rename(target)
            raise
    print(f"Checked {len(EXPECTED)} files. Ready to build 7TV Safari.")


if __name__ == "__main__":
    main()
