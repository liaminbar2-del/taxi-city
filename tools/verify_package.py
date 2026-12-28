"""Check that the split game assets can be assembled without data loss."""

from pathlib import Path
import hashlib
import re
import subprocess

root = Path(__file__).resolve().parents[1]
runtime = root / 'runtime'
html = (root / 'index.html').read_text(encoding='utf-8')
loader = (runtime / 'game-loader.js').read_text(encoding='utf-8')
count = int(re.search(r'const count = (\d+);', loader).group(1))
game = b''.join((runtime / f'game-{i:02}.js').read_bytes() for i in range(count))
assert len(game) > 2_000_000
assert game.lstrip().startswith(b"import {metroNow478")
assert b"from '/metro-core-478.js'" in game
assert b'2026-12-28-biscayne-shift-546' in game
assert len(list(runtime.glob('styles-*.css'))) == len(re.findall(r'/runtime/styles-\d+\.css', html))
assert len(list(runtime.glob('miami-dem-2021.part-*.bin'))) == 22
dem = b''.join((runtime / f'miami-dem-2021.part-{i:02}.bin').read_bytes() for i in range(22))
assert hashlib.sha256(dem).hexdigest() == '78e1fc132148bf79cd4b8d11c19e9acebfde602272d8cbdb38a78a211def7e5d'
assert b'<<<<<<<' not in game and '<<<<<<<' not in html

source = root / 'tools' / '.verify-game.mjs'
try:
    source.write_bytes(game)
    node = Path.home() / '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'
    subprocess.run([str(node), '--check', str(source)], check=True)
finally:
    source.unlink(missing_ok=True)

print(f'OK: {count} code parts, 22 terrain parts, {len(dem)} terrain bytes')
