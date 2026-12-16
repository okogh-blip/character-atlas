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
    errors, requested = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: requested.append(request.url))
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

    # Every choice in the first three selectors shows a finished illustration
    # with that trait.
    page.evaluate("""() => {
      const traits = [
        (look, k) => look.p === +personalities[k].no,
        (look, k) => look.h === +DATA[k].no,
        (look, k) => look.w === +wardrobe[k].d.no && look.o === wardrobe[k].o.name
      ];
      for (let i = 0; i < 3; i++) {
        const select = controls[i].select;
        for (let k = 0; k < select.length; k++) {
          select.selectedIndex = k;
          select.dispatchEvent(new Event('change'));
          const img = document.querySelector('#poster > img.full');
          const look = illustrations.find(x => img && img.getAttribute('src') === x.src);
          if (!look || !traits[i](look, k) || select.selectedIndex !== k)
            throw Error('No illustration for selector ' + i + ' option ' + k);
        }
      }
    }""")

    page.locator(".lock").first.tap()
    person = page.input_value("#pick0")
    page.tap("#reroll")
    assert page.input_value("#pick0") == person
    assert page.locator("#poster > img.full").count() == 1

    # A hairstyle never drawn with the locked personality keeps the current
    # illustration and says why.
    shown, missing = page.evaluate("""() => {
      const p = +personalities[controls[0].select.selectedIndex].no;
      const k = DATA.findIndex(d => !illustrations.some(x => x.p === p && x.h === +d.no));
      return [document.querySelector('#poster > img.full').getAttribute('src'), k];
    }""")
    assert missing >= 0
    page.select_option("#pick1", str(missing))
    assert page.input_value("#pick0") == person
    assert page.input_value("#pick1") != str(missing)
    assert page.locator("#poster > img.full").get_attribute("src") == shown
    assert "一枚絵がありません" in page.inner_text("#hint")

    # The detail view shows and saves the same illustration.
    page.tap("#mixOpen")
    assert page.locator("#detailImage img").get_attribute("src") == shown
    assert page.is_visible("#saveLook") and page.is_visible("#detailWear")
    page.tap("#closeBtn")

    assert page.evaluate("typeof AtlasParts === 'undefined' && !document.querySelector('atlas-look')")
    assert not [url for url in requested if "/parts/" in url or "parts.js" in url]
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    assert not errors, errors
    browser.close()
    print(f"Verified {len(files)} complete illustrations, outfit changes, selectors and locks.")
