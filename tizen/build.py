"""Собирает .wgt для Samsung Tizen. С --sign использует профиль Tizen Studio."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

SOURCE = Path(__file__).resolve().parent
OUT = SOURCE.parent / "out"
FILES = (
    "config.xml", "icon.png", "index.html", "home.css", "i18n.js",
    "home.js", "tv.js", "settings.js", "vetro-picture.js", "connections.js", "search.js", "wireless.js", "wallpapers.js",
    "night-lake.jpg", "wallpapers/torii.jpg", "wallpapers/coast.jpg", "wallpapers/cabin.jpg",
    "wallpapers/dunes.jpg", "wallpapers/aurora.jpg",
    "controls-backdrop.jpg", "controls-icons.woff2", "noto-sans-sc.woff2",
    "blocklists/pihole-blocklist.txt", "blocklists/samsung-ads-telemetry.txt",
)
LICENSES = (
    "licenses/CleanYourTV-MIT.txt", "licenses/OFL-Noto-Sans-SC.txt",
    "LICENSE", "licenses/Free-My-TV-MIT.txt", "licenses/LICENSE-material-symbols.txt",
)


def tizen_cli():
    name = "tizen.bat" if os.name == "nt" else "tizen"
    studio = [Path.home() / "tizen-studio"]
    if os.name == "nt":
        studio.append(Path("C:/tizen-studio"))
    if os.environ.get("TIZEN_STUDIO"):
        studio.insert(0, Path(os.environ["TIZEN_STUDIO"]))
    for root in studio:
        cli = root / "tools" / "ide" / "bin" / name
        if cli.is_file():
            return str(cli)
    return shutil.which(name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sign", metavar="ПРОФИЛЬ")
    args = parser.parse_args()
    cli = tizen_cli() if args.sign else None
    if args.sign and not cli:
        parser.exit(1, "Установите Tizen Studio или укажите его папку в TIZEN_STUDIO.\n")

    OUT.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=OUT) as workspace:
        work = Path(workspace)
        unsigned = work / "Clear-TV-Samsung-unsigned.wgt"
        with ZipFile(unsigned, "w", ZIP_DEFLATED) as archive:
            for name in FILES:
                archive.write(SOURCE / name, name)
            for name in LICENSES:
                archive.write(SOURCE.parent / name, name)
        result = unsigned
        name = unsigned.name
        if cli:
            signed = work / "signed"
            signed.mkdir()
            subprocess.run(
                [cli, "package", "-t", "wgt", "-s", args.sign, "-o", str(signed), "--", str(unsigned)],
                check=True,
            )
            packages = list(signed.glob("*.wgt"))
            if len(packages) != 1:
                parser.exit(1, "Tizen Studio не вернула подписанный пакет.\n")
            result = packages[0]
            with ZipFile(result) as archive:
                if not {"author-signature.xml", "signature1.xml"} <= set(archive.namelist()):
                    parser.exit(1, "В пакете отсутствуют подписи Tizen.\n")
            name = "Clear-TV-Samsung.wgt"
        result.replace(OUT / name)
    print(OUT / name)


if __name__ == "__main__":
    main()
