import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_STORED

root = Path(__file__).resolve().parent
dest = root / "dist"
dest.mkdir(exist_ok=True)
tag = "plugins-v2.10.0"
base = "https://github.com/Sharl210/antigravity-android-plugins/releases/download/" + tag + "/"
plugins = []
source = root / "src/chrome-devtools-plugin"
license_text = (source / "LICENSE").read_bytes()


def add(archive, name, content):
    info = ZipInfo(name)
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    archive.writestr(info, content, compress_type=ZIP_STORED)


def publish(name, data, origin):
    meta = json.loads(data["plugin.json"])
    assert meta["name"] == name
    assert meta["license"] in ("Apache-2.0", "MIT")
    if meta["license"] == "Apache-2.0":
        data.setdefault("LICENSE", license_text)
    assert data.get("LICENSE")
    version = meta["version"]
    output = dest / f"{name}-{version}.zip"
    with ZipFile(output, "w") as archive:
        for filename, contents in sorted(data.items()):
            assert ".." not in filename and not filename.startswith("/") and "\\" not in filename
            add(archive, filename, contents)
    with ZipFile(output) as archive:
        assert archive.testzip() is None
    plugins.append(dict(id=name, version=version, license=meta["license"], source=origin,
                        minAppVersion=meta.get("minAppVersion","26.51215.12"), archiveUrl=base + output.name,
                        sha256=hashlib.sha256(output.read_bytes()).hexdigest(),
                        modules={k: hashlib.sha256(v).hexdigest() for k, v in sorted(data.items()) if k.endswith(".cjs")}))


publish(source.name, {file.relative_to(source).as_posix(): file.read_bytes()
                      for file in source.rglob("*") if file.is_file()}, "source")
for plugin in ["github", "android-cli-plugin"]:
    with ZipFile(root / "plugins" / plugin / (plugin + ".zip")) as zipped:
        publish(plugin, {entry.filename: zipped.read(entry) for entry in zipped.infolist()
                         if not entry.is_dir()}, "upstream-package")
catalog = json.dumps(dict(schema=1, tag=tag, plugins=plugins), indent=2)
(dest / "catalog.json").write_bytes((catalog + "\n").encode())
hashes = "".join(f"{hashlib.sha256(file.read_bytes()).hexdigest()}  {file.name}\n"
                 for file in sorted(dest.iterdir()) if file.name in {"catalog.json", *(entry["archiveUrl"].split("/")[-1] for entry in plugins)})
(dest / "SHA256SUMS").write_bytes(hashes.encode())
print(hashes)
