"""With Playwright and Chromium installed, run python -m http.server 8000
from the repo root, then python _tests/shuffle.py [site URL] in another shell.
"""
import json
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
site = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/"
manifest = json.loads((root / "assets/generation-log.json").read_text(encoding="utf-8"))
files = {file.name for file in (root / "assets/images").glob("*.webp")}
assert manifest["portraits"] == len(files)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            is_mobile=True, has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(site + "?look=15", wait_until="domcontentloaded")
    assert page.locator("#poster > img").get_attribute("src") == "assets/images/Mix15.webp"
    assert page.evaluate("[DATA.length, wardrobe.length]") == [50, 102]

    # Exercise both buttons and the actual DOM, including every wardrobe change.
    drawn = page.evaluate("""async count => {
      const results = [];
      const art = async () => {
        const img = document.querySelector('#poster > img.full');
        if (!img) throw Error('Expected one complete illustration');
        await img.decode();
        if (document.querySelector('#faceZoom img').src !== img.src)
          throw Error('Mismatched inset: ' + img.src);
        return img.src;
      };
      for (let i = 0; i < count; i++) {
        document.getElementById(i % 2 ? 'quickShuffle' : 'reroll').click();
        const first = await art();
        results.push(first.split('/').pop());
        document.getElementById('compare').click();
        const pair = document.querySelectorAll('#poster .frame > img.full');
        if (pair.length !== 2 || pair[0].src !== first || pair[1].src === first)
          throw Error('Expected two distinct illustrated outfits for ' + first);
        document.getElementById('compare').click();
        document.getElementById('changeWear').click();
        if (await art() !== pair[1].src) throw Error('Wrong alternate for ' + first);
      }
      return results;
    }""", len(files))
    assert set(drawn) == files, files.difference(drawn)

    page.locator(".lock").first.tap()
    person = page.input_value("#pick0")
    page.tap("#reroll")
    assert page.input_value("#pick0") == person
    assert page.locator("#poster > img.full").count() == 1
    page.tap("#freeShuffle")
    page.wait_for_selector("#poster atlas-look.loaded")
    assert page.input_value("#pick0") == person
    # Reproduce the bun and blazer case and verify the selected expression
    # comes from the face sheet painted for that hairstyle, over its fringe.
    # A wardrobe change must keep the face.
    page.select_option("#pick1", "30")
    page.select_option("#pick2", label="ストリート系・制服")
    page.select_option("#expression", "22")
    page.select_option("#eyeTone", index=4)
    page.select_option("#faceProp", "2")
    page.wait_for_selector("#poster atlas-look.loaded")
    assert page.evaluate("""async () => {
      const main = document.querySelector('#poster atlas-look');
      const inset = document.querySelector('#faceZoom atlas-look');
      const [, , fringe, face, tint, frames] = main.plan.stack;
      return await inset.ready && inset.blob === main.blob &&
        fringe.path.endsWith('/hair/No31-face.webp') &&
        face.path.endsWith('/faces/No31.webp') &&
        face.sx === 1 * 300 && face.sy === 3 * 300 &&
        tint.path.endsWith('/eyes/04.webp') && tint.sx === face.sx && tint.sy === face.sy &&
        frames.path.endsWith('/detail/02.webp') &&
        main.firstChild.naturalWidth === 1120 && main.firstChild.naturalHeight === 2240;
    }""")
    page.tap("#changeWear")
    page.wait_for_selector("#poster atlas-look.loaded")
    assert page.input_value("#pick1") == "30" and page.input_value("#expression") == "22"
    page.tap("#quickShuffle")
    page.wait_for_selector("#poster atlas-look.loaded")
    assert page.input_value("#pick0") == person and page.input_value("#expression") == "22"
    page.select_option("#expression", "29")
    page.wait_for_selector("#poster atlas-look.loaded")
    assert page.evaluate("""(() => {
      const paths = document.querySelector('#poster atlas-look').plan.stack.map(part => part.path);
      return paths.some(path => path.includes('/heads/No')) &&
        !paths.some(path => path.includes('/eyes/') || path.includes('/faces/'));
    })()""")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    assert not errors, errors
    browser.close()
    print(f"Verified {len(files)} complete illustrations, outfit changes, locks and parts.")
