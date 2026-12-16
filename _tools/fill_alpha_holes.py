"""Make the painted outfits solid again where light colours lost their opacity.

The outfit and pose parts were cut out of paintings on a white background
with a key that also made light paint transparent: white shirts, sleeves,
socks, lace and highlights became partly or fully see-through, so the back
hair (drawn behind the body) showed through the clothes.

Inside the painted outline the right appearance is the painting on white:
  * pixels that kept any opacity still hold their painted colour, so they
    become fully opaque;
  * pixels the key made fully transparent were the whitest paint; the encoder
    discarded their colour, so they become opaque white.
Outside the outline nothing changes, so the silhouette keeps its edge.
Empty space enclosed by the figure (inside a bag strap, say) turns white,
which is what it was in the painting.

Face parts (heads/ tiles and the hair/NoXX-face fringe bases) are feathered
at the top so they blend into the back hair; for them only holes that are
enclosed by opaque paint are filled, and only the alpha channel is rewritten
(the painted VP8 data stays byte for byte). The back hair sprites are left
alone: the gaps between their strands are meant to be open.

usage: python _tools/fill_alpha_holes.py [--check] PART_DIR...
"""
import io
import struct
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

OUTLINE_GAP = 5    # bridge breaks in the painted outline up to this size, in pixels


def outside_region(solid):
    """Pixels connected to the image border without crossing the outline."""
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (OUTLINE_GAP, OUTLINE_GAP))
    closed = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, kernel)
    clear = np.pad(1 - closed, 1, constant_values=1)
    _, labels = cv2.connectedComponents(clear, connectivity=4)
    return (labels == labels[0, 0])[1:-1, 1:-1]


def solid_figure(img):
    """BGRA image with the inside of the outline opaque, blank paint white."""
    out = img.copy()
    alpha = img[:, :, 3]
    inside = ~outside_region((alpha >= 128).astype(np.uint8))
    out[inside & (alpha == 0), :3] = 255
    out[inside, 3] = 255
    return out


def enclosed_holes_alpha(img):
    alpha = img[:, :, 3]
    clear = (alpha < 128).astype(np.uint8)
    count, labels = cv2.connectedComponents(clear, connectivity=4)
    border = np.zeros(count, bool)
    border[np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))] = True
    level = img[:, :, :3].max(axis=2)
    hole = ~border[labels] & (labels > 0) & (level >= 24)
    return np.where(hole, 255, alpha).astype(np.uint8)


def webp_chunks(data):
    if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
        raise ValueError('not a WebP file')
    chunks, i = [], 12
    while i < len(data):
        tag, size = data[i:i + 4], struct.unpack('<I', data[i + 4:i + 8])[0]
        chunks.append((tag, data[i + 8:i + 8 + size]))
        i += 8 + size + (size & 1)
    return chunks


def webp_bytes(chunks):
    body = b''.join(tag + struct.pack('<I', len(payload)) + payload + (b'\0' if len(payload) & 1 else b'')
                    for tag, payload in chunks)
    return b'RIFF' + struct.pack('<I', 4 + len(body)) + b'WEBP' + body


def with_new_alpha(data, alpha):
    """Replace only the lossless ALPH chunk; the painted VP8 data stays byte for byte."""
    buf = io.BytesIO()
    probe = np.zeros(alpha.shape + (4,), np.uint8)
    probe[:, :, 3] = alpha
    Image.fromarray(probe, 'RGBA').save(buf, 'WEBP', quality=1, alpha_quality=100, method=6)
    fresh = dict(webp_chunks(buf.getvalue()))
    chunks = webp_chunks(data)
    if [tag for tag, _ in chunks] != [b'VP8X', b'ALPH', b'VP8 ']:
        raise ValueError('unexpected WebP chunk layout')
    return webp_bytes([(tag, fresh[b'ALPH'] if tag == b'ALPH' else payload) for tag, payload in chunks])


def encode(bgra):
    """Lossy colour at a quality that keeps the painting visually identical,
    lossless alpha."""
    buf = io.BytesIO()
    Image.fromarray(cv2.cvtColor(bgra, cv2.COLOR_BGRA2RGBA), 'RGBA').save(
        buf, 'WEBP', quality=95, method=6, alpha_quality=100)
    return buf.getvalue()


def kind(path):
    if path.parent.name == 'heads' or path.name.endswith('-face.webp'):
        return 'face'
    if path.parent.name in ('wear', 'pose'):
        return 'body'
    return None


def repair(path, check=False):
    img = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    if img is None or img.ndim != 3 or img.shape[2] != 4:
        raise SystemExit(f'{path}: expected an RGBA image')
    if kind(path) == 'face':
        new_alpha = enclosed_holes_alpha(img)
        changed = int((new_alpha != img[:, :, 3]).sum())
        if changed and not check:
            data = with_new_alpha(path.read_bytes(), new_alpha)
            out = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_UNCHANGED)
            if not (np.array_equal(out[:, :, 3], new_alpha) and np.array_equal(out[:, :, :3], img[:, :, :3])):
                raise SystemExit(f'{path}: alpha did not round-trip')
            path.write_bytes(data)
        return changed
    fixed = solid_figure(img)
    changed = int((fixed[:, :, 3] != img[:, :, 3]).sum())
    if changed and not check:
        data = encode(fixed)
        out = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_UNCHANGED)
        if not np.array_equal(out[:, :, 3], fixed[:, :, 3]):
            raise SystemExit(f'{path}: alpha did not round-trip')
        path.write_bytes(data)
    return changed


def main(args):
    check = '--check' in args
    total = 0
    for folder in (Path(a) for a in args if a != '--check'):
        for path in sorted(folder.glob('*.webp')):
            if kind(path) is None:
                continue
            changed = repair(path, check)
            total += changed
            print(f'{path}: {changed} pixels {"would change" if check else "made opaque"}')
    print(f'{total} pixels in all')


if __name__ == '__main__':
    main(sys.argv[1:])
