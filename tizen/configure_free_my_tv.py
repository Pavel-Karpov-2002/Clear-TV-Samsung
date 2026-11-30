"""Configure the app shelf, Home return and RAM display in Free My TV 1.5.0."""

import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

SHELF = [
    "9Ur5IzDKqV.TizenYouTube",
    "LuOVXzgX7A.kpTizen",
    "FD7JrMU4L1.ivi",
    "org.apps2samsung.overscan",
    "com.samsung.tv.store",
]
SIGNATURES = {"author-signature.xml", "signature1.xml", "signature2.xml"}
APP_CONTROL = """    <tizen:app-control>
        <tizen:src name="index.html" reload="disable"/>
        <tizen:operation name="http://tizen.org/appcontrol/operation/default"/>
    </tizen:app-control>
"""
RAM_CSS = """
#clear-tv-ram {
  position: absolute;
  top: 216px;
  right: 80px;
  color: #45454c;
  font-size: 23px;
  line-height: 34px;
  font-weight: 600;
}
.night #clear-tv-ram { color: #e3e3e7; }
"""


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError("Unsupported Free My TV package layout: " + old)
    return text.replace(old, new)


def configure(source, target):
    prefix = "window.CONFIG = "
    with ZipFile(source) as original:
        header, config = original.read("config.js").decode("utf-8").split(prefix, 1)
        settings = json.loads(config.rstrip().removesuffix(";"))
        settings["shelfApps"] = SHELF
        settings["homeButton"] = True
        settings["showCrypto"] = False
        settings["showWeather"] = False
        settings["samsungLite"] = True
        manifest = original.read("config.xml").decode("utf-8")
        profile = '    <tizen:profile name="tv-samsung"/>'
        manifest = replace_once(manifest, profile, APP_CONTROL + profile)
        manifest = replace_once(manifest, 'background-support="disable"', 'background-support="enable"')
        manifest = replace_once(manifest, 'required_version="2.3"', 'required_version="2.4"')
        index = original.read("index.html").decode("utf-8")
        index = replace_once(index, '<div id="buttons"></div>',
                             '<div id="buttons"></div><div id="clear-tv-ram" hidden></div>')
        index = replace_once(index, "</body>", '<script src="clear-tv-ram.js"></script>\n</body>')
        tv_script = replace_once(
            original.read("tv.js").decode("utf-8"),
            "  if (tizen2 || oldWebos || ((webos || samsung) && lowMemory)) {",
            "  if ((samsung && CONFIG.samsungLite) || tizen2 || oldWebos || ((webos || samsung) && lowMemory)) {",
        )
        data_script = replace_once(
            original.read("data.js").decode("utf-8"),
            "weather: function () { return pick('weather', true); },",
            "weather: function () { return pick('weather', CONFIG.showWeather !== false); },",
        )
        data_script = replace_once(
            data_script,
            "    if (fetchingWeather || (now - weatherAt < 30 * 60000 && now >= weatherAt)) return;",
            "    if (!Prefs.weather() || fetchingWeather || (now - weatherAt < 30 * 60000 && now >= weatherAt)) return;",
        )
        changed = {
            "config.js": header + prefix + json.dumps(settings) + ";\n",
            "config.xml": manifest,
            "index.html": index,
            "home.css": original.read("home.css").decode("utf-8") + RAM_CSS,
            "data.js": data_script,
            "tv.js": replace_once(
                tv_script,
                "  var HUB_IDS = {",
                "  var HUB_IDS = {\n    'LuOVXzgX7A.kpTizen': '111399000037', 'FD7JrMU4L1.ivi': '111199000746',",
            ),
        }
        with ZipFile(target, "w", ZIP_DEFLATED) as output:
            for name in original.namelist():
                if name in changed:
                    output.writestr(name, changed[name])
                elif name not in SIGNATURES:
                    output.writestr(name, original.read(name))
            output.write(Path(__file__).with_name("free_my_tv_ram.js"), "clear-tv-ram.js")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    args = parser.parse_args()
    if args.source.resolve() == args.target.resolve():
        parser.error("Use different source and target paths.")
    configure(args.source, args.target)
