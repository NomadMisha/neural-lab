"""Prepare the public files without exposing repository metadata or the developer export."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import shutil

root = Path(__file__).resolve().parents[1]
src = root / 'dist'
out = root / '_site'
if out.exists():
    shutil.rmtree(out)
out.mkdir()
with ZipFile(out/'Neural-Lab-source.zip','w',ZIP_DEFLATED) as archive:
    for f in sorted(src.rglob('*')):
        rel = f.relative_to(src)
        if f.is_symlink() or any(x.startswith('.') for x in rel.parts):
            raise ValueError(rel)
        if not f.is_file() or f.suffix == '.zip':
            continue
        if f.suffix not in {'.woff','.woff2','.css','.js','.svg'} and rel.as_posix() != 'index.html' and not f.name.endswith('-OFL.txt'):
            raise ValueError(rel)
        target = out/rel
        target.parent.mkdir(exist_ok=True,parents=True)
        data = f.read_bytes()
        if f.name == 'index.html':
            data = data.replace(b'<head>', b'<head><meta name="robots" content="noindex,nofollow,noarchive">')
            assert b'noindex' in data
        target.write_bytes(data)
        archive.write(target,rel.as_posix())
(out/'_headers').write_text("""/*
  X-Robots-Tag: noindex, nofollow, noarchive
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
""")
