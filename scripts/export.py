"""Package the HTML prototype with its source. Standard library only.

The small packer supports named imports between the local ES modules in this
project. The deployed site itself uses native modules and needs no compilation.
"""
from pathlib import Path
from base64 import b64encode
from zipfile import ZipFile, ZIP_DEFLATED
import re

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
modules = {}
dependencies = {}
exports = {}


def binary_url(path, mime):
    return 'data:' + mime + ';base64,' + b64encode(path.read_bytes()).decode()


def collect(path):
    key = path.relative_to(dist).as_posix()
    if key in modules:
        return key
    imports = []

    def resolve(match):
        names, rel = match.groups()
        dependency = collect((path.parent / rel).resolve())
        fields = [name.strip().split(' as ') for name in names.split(',')]
        exports.setdefault(dependency, set()).update(col[0] for col in fields)
        imports.append('const {' + ','.join(':'.join(col) for col in fields) +
                       '} = registry["' + dependency + '"]')
        return ''

    js = re.sub(r"^import \{(.*?)\} from '(.+?)'\s*$", resolve,
                path.read_text(), flags=re.M)
    js = re.sub(r'^export \{.*?\}$', '', js, flags=re.M)
    js = re.sub(r'^export ', '', js, flags=re.M)
    modules[key] = '\n'.join(imports) + '\n' + js
    return key


def build():
    html = (dist / 'index.html').read_text()
    mark = binary_url(dist / 'mark.svg', 'image/svg+xml')
    collect(dist / 'app.js')
    js = '"use strict"; const registry = {};\n'
    for name, content in modules.items():
        public = ','.join(sorted(exports.get(name, set())))
        js += 'registry["'+name+'"] = (()=>{\n'+content+'\nreturn {'+public+'}\n})();\n'
    js = js.replace('mark.svg', mark)
    # The portable copy already ships with the project files beside it.
    js = re.sub(r'<a class="btn" href="Neural-Lab-source.zip".*?</a>',
                '<span class="meta">Исходники находятся в папке dist распакованного проекта.</span>', js)
    css = '\n'.join((dist / 'style' / name).read_text() for name in
                    ['system.css', 'desk.css', 'views.css', 'typography.css', 'study.css', 'glossary.css'])
    css = re.sub(r'url\(\.\./fonts/(.+?)\)',
                 lambda m: 'url(' + binary_url(dist/'fonts'/m[1], 'font/' + Path(m[1]).suffix[1:]) + ')', css)
    html = html.replace('mark.svg', mark)
    html = re.sub(r'<link rel="stylesheet"[^>]*>', '', html)
    html = html.replace('</head>', '<style>'+css+'</style></head>')
    html = html.replace('<script type="module" src="app.js"></script>',
                        '<script>'+js+'</script>')
    return html


if __name__ == '__main__':
    portable = build()
    with ZipFile(dist/'Neural-Lab-source.zip', 'w', compression=ZIP_DEFLATED) as out:
        out.writestr('Neural-Lab.html', portable)
        for path in [root/'README.md', root/'package.json', root/'scripts/export.py',
                     *sorted((root/'tests').glob('*.mjs')), *sorted(dist.rglob('*'))]:
            if path.is_file() and path.suffix not in {'.zip', '.map'} and (
                    path.suffix != '.html' or path.name == 'index.html'):
                out.write(path, path.relative_to(root))
