"""With Playwright and Chromium installed, run python -m http.server 8000
from the repo root, then python _tests/shuffle.py [site URL] in another shell.
"""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
site = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/"
files = {file.name for file in (root / "assets/images").glob("*.webp")}
browser_path = next(filter(None, map(shutil.which, ("chromium", "google-chrome"))), None)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, args=["--no-sandbox"])
    context = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                                  has_touch=True, reduced_motion="reduce")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    # ---- List: every character opens, with every outfit drawn.
    page.goto(site, wait_until="load")
    assert page.is_visible("#listView") and page.is_hidden("#mixView")
    people, looks = page.evaluate("[DATA.length, wardrobe.length]")
    assert page.locator(".card").count() == people
    seen = page.evaluate("""async () => {
      const seen = new Set();
      for (const card of document.querySelectorAll('.card')) {
        card.click();
        if (!$('detail').open) throw Error('Detail did not open: ' + card.dataset.no);
        for (const tab of $('tabs').children) {
          tab.click();
          const img = document.querySelector('#detailImage img');
          await img.decode();
          seen.add(img.getAttribute('src').split('/').pop());
          if (!$('prompt').value.includes(tab.textContent)) throw Error('Prompt: ' + card.dataset.no);
        }
        $('detail').close();
        await new Promise(done => setTimeout(done, 5));
      }
      return [...seen];
    }""")
    assert len(seen) == looks and set(seen) <= files

    # Outfit switch, categories and search.
    for mode in ("school", "other", "club", "gym", "auto"):
        page.select_option("#viewMode", mode)
        assert page.locator(".card").count() == people
    for chip in page.locator("#chips .chip").all():
        chip.tap()
        assert page.locator(".card").count() == int(chip.locator("b").text_content())
    page.locator("#chips .chip").first.tap()
    page.fill("#search", "弓道部")
    assert 1 <= page.locator(".card").count() < people
    page.fill("#search", "存在しない言葉")
    assert page.locator(".card").count() == 0
    page.tap(".empty button")
    assert page.locator(".card").count() == people

    # Next/previous, and the back gesture closes only the sheet.
    page.evaluate("scrollTo(0, 1500)")
    page.wait_for_timeout(100)
    at = page.evaluate("scrollY")
    page.locator(".card").nth(20).tap()
    page.tap("#nextChar")
    assert page.inner_text("#detailMeta").startswith("No.22")
    page.go_back()
    page.wait_for_timeout(200)
    assert not page.evaluate("$('detail').open") and page.is_visible("#listView")
    assert abs(page.evaluate("scrollY") - at) < 400

    # ---- Use a character in the mix screen.
    page.locator('.card[data-no="51"]').tap()
    page.tap("#useMix")
    page.wait_for_timeout(200)
    assert page.is_visible("#mixView") and "No51" in page.locator("#poster > img").get_attribute("src")

    # Every illustration can be drawn, compared and taken back.
    drawn = page.evaluate("""async count => {
      const results = [];
      // The old picture stays up until the new one has loaded.
      const art = async () => {
        for (let wait = 0; wait < 400; wait++) {
          const img = document.querySelector('#poster > img.full');
          if (img && img.getAttribute('src') === shown.src && img.naturalWidth) return img.src;
          await new Promise(done => setTimeout(done, 10));
        }
        throw Error('Not shown: ' + shown.src);
      };
      for (let i = 0; i < count; i++) {
        const before = await art();
        $('reroll').click();
        $('undo').click();
        if (await art() !== before) throw Error('Undo did not restore ' + before);
        past.length = 0; drawn.delete([...drawn].pop());
        $('reroll').click();
        const now = await art();
        if (document.querySelector('#faceZoom img').src !== now) throw Error('Mismatched inset');
        results.push(now.split('/').pop());
        $('compare').click();
        const pair = [...document.querySelectorAll('#poster .frame > img')].map(x => x.src);
        if (pair.length < 2 || new Set(pair).size !== pair.length || !pair.includes(now))
          throw Error('Compare failed for ' + now);
        if (pair.length !== $('wearButtons').children.length) throw Error('Outfit buttons: ' + now);
        $('compare').click();
      }
      return results;
    }""", len(files))
    assert set(drawn) == files, files.difference(drawn)

    # Every choice offered in the picker shows a picture with that trait.
    page.evaluate("""async () => {
      const traits = [
        (look, k) => look.p === +personalities[k].no,
        (look, k) => look.h === +DATA[k].no,
        (look, k) => look.w === +wardrobe[k].d.no && look.o === wardrobe[k].o.name
      ];
      for (let i = 0; i < 3; i++) {
        const { select } = controls[i];
        for (let k = 0; k < select.length; k++) {
          select.selectedIndex = k;
          select.onchange();
          if (!traits[i](shown, k) || select.selectedIndex !== k)
            throw Error('No illustration for selector ' + i + ' option ' + k);
        }
      }
    }""")

    # Fixed conditions survive shuffling and limit the picker.
    page.evaluate("useConcept(14)")
    page.locator(".lock").first.tap()
    person = page.input_value("#pick0")
    for _ in range(5):
        page.tap("#reroll")
        assert page.input_value("#pick0") == person
    page.locator(".pick-open").nth(1).tap()
    options = page.locator("#pickerGrid .option")
    assert 1 < options.count() < people
    page.locator("#pickerGrid .option[aria-pressed=false]").first.tap()
    page.wait_for_timeout(100)
    assert not page.evaluate("$('picker').open") and page.input_value("#pick0") == person
    page.tap("#unlockAll")
    assert page.is_hidden("#unlockAll")

    # The detail view shows and can save the same illustration.
    shown = page.locator("#poster > img.full").get_attribute("src")
    page.tap("#mixOpen")
    assert page.locator("#detailImage img").get_attribute("src") == shown
    assert page.is_visible("#saveLook")
    page.tap("#closeBtn")

    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    assert not errors, errors
    browser.close()
    print(f"Verified {people} characters, {looks} outfits and {len(files)} illustrations.")
