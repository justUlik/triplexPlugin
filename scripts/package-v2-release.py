"""Package the self-contained runtime, including installed local parser dependencies."""
from pathlib import Path
import hashlib
import subprocess
import zipfile

root = Path(__file__).resolve().parent.parent
subprocess.run(['node', 'scripts/build-v2-features.mjs', '--check'], cwd=root, check=True)
if not (root / 'v2/node_modules/mammoth/package.json').is_file():
    raise SystemExit('Install parser dependencies with npm ci --prefix v2 before packaging.')
destination = root / 'dist/ChatToDesign-v2-2026-12-10-full.zip'
destination.parent.mkdir(exist_ok=True)
files = ['manifest.json','main.js','ui.html','gigachat-bridge.mjs','package.json','package-lock.json','README.md','RELEASE.md']
folders = ['assets','features','contracts','knowledge','scripts','node_modules']
with zipfile.ZipFile(destination, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for name in files:
        path = root / 'v2' / name
        archive.write(path, 'v2/' + name)
    for name in folders:
        for path in sorted((root / 'v2' / name).rglob('*')):
            if not path.is_file() or path.is_symlink() or path.name in {'.DS_Store','.npmrc'}:
                continue
            archive.write(path, str(path.relative_to(root)))
with zipfile.ZipFile(destination) as archive:
    if archive.testzip():
        raise SystemExit('Archive integrity check failed.')
    for name in ['main.js','ui.html','manifest.json','gigachat-bridge.mjs']:
        assert archive.read('v2/'+name) == (root/'v2'/name).read_bytes()
digest = hashlib.sha256(destination.read_bytes()).hexdigest()
destination.with_suffix('.zip.sha256').write_text(digest+'  '+destination.name+'\n')
print(str(destination))
print(f'{destination.stat().st_size} bytes; SHA256 {digest}')
