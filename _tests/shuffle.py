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
        // Never another girl: one mix example, or one catalog character.
        const who = src => src.match(/(Mix|No)([0-9]+)/)[0];
        if (pair.some(src => who(src) !== who(now))) throw Error('Another character beside ' + now);
        if (pair.length !== (shown.slot < 0 ? $('wearButtons').children.length : 2)) throw Error('Frames: ' + now);
        $('compare').click();
      }
      return results;
    }""", len(files))
    assert set(drawn) == files, files.difference(drawn)

    # An outfit a mix example lacks comes from the character with the same face.
    page.evaluate("""() => {
      for (let i = 0; i < concepts.length; i++) for (let k = 0; k < 4; k++) {
        useConcept(i);
        const face = shown.h;
        $('wearButtons').children[k].click();
        if (shown.slot !== i && shown.w !== face) throw Error('Another character: example ' + (i + 1));
        if (wearKind(shown.o) !== wearKinds[k]) throw Error('Outfit button ' + k + ': example ' + (i + 1));
      }
    }""")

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

    # No control may move, whatever the picture, its text or its outfits.
    for width, height in ((390, 844), (820, 1106), (1440, 900)):
        page.set_viewport_size({"width": width, "height": height})
        moved = page.evaluate("""() => {
          const spots = {};
          for (const look of illustrations) for (const pair of [false, true]) {
            setComparing(pair);
            selectIllustration(look, 0);
            for (const e of document.querySelectorAll('#mixView button, #poster, #mixName, #hint')) {
              if (e.closest('#gallery') || !e.offsetWidth) continue;
              const r = e.getBoundingClientRect();
              const key = e.id || e.textContent.replace(/[0-9/]/g, '').slice(0, 3) + e.className;
              (spots[key] ??= new Set()).add([r.x, r.y, r.width, r.height].map(Math.round).join());
            }
          }
          setComparing(false);
          return ['poster', 'compare', 'wearLock', 'reroll', 'mixOpen', 'undo', 'mixName', 'hint', '制服', '私服', '体操服', '部活']
            .filter(key => spots[key]?.size !== 1);
        }""")
        assert not moved, (width, moved)
        if width > 720:
            # The picture gets the room, and nothing in the side panel is cut off.
            stage, panel, cut = page.evaluate("""() => [
              document.querySelector('.stage').offsetWidth, document.querySelector('.studio').offsetWidth,
              [...document.querySelectorAll('.studio button')].filter(b => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).length +
              (document.querySelector('.mix-bar').scrollWidth > document.querySelector('.mix-bar').clientWidth)]""")
            assert panel <= 340 and stage > panel * 1.6 and not cut, (width, stage, panel, cut)
    page.set_viewport_size({"width": 390, "height": 844})

    # The outfit lock keeps the outfit, or the side-by-side view, on show.
    page.evaluate("""() => {
      const total = {制服: 0, 私服: 0, 体操服: 0, 部活: 0};
      for (const look of illustrations)
        if (look.o.includes('制服')) total.制服++; else if (look.o in total) total[look.o]++;
      for (const kind in total) {
        selectIllustration(illustrations.find(x => x.slot < 0 && x.o === kind), 0);
        $('wearLock').click();
        const seen = new Set();
        for (let i = 0; i < total[kind]; i++) {
          $('reroll').click();
          seen.add(shown.src);
          if (!(kind === '制服' ? shown.o.includes(kind) : shown.o === kind) || comparing)
            throw Error('Outfit not kept: ' + kind + ' ' + shown.title);
          const held = document.querySelectorAll('#wearButtons .held');
          if (held.length !== 1 || !held[0].querySelector('.badge')) throw Error('Not marked: ' + kind);
        }
        if (seen.size !== total[kind]) throw Error(kind + ' dealt ' + seen.size + ' of ' + total[kind]);
        $('compare').click();
        let person = currentMix().d;
        for (let i = 0; i < 20; i++) {
          $('reroll').click();
          const frames = document.querySelectorAll('#poster .frame').length, m = currentMix();
          if (!comparing || frames !== (shown.slot < 0 ? 4 : 2)) throw Error('Comparison not kept: ' + kind);
          if (m.face === person) throw Error('Same character: ' + person.name);
          person = m.face;
        }
        $('compare').click();
        $('unlockAll').click();
        if (wearHeld) throw Error('Still held');
      }
      $('compare').click();
      $('reroll').click();
      if (comparing) throw Error('Comparison should end without the lock');
      // With the lock on, the pickers only offer that kind of outfit.
      selectIllustration(illustrations.find(x => x.slot < 0 && x.o === '体操服'), 0);
      $('wearLock').click();
      for (let k = 0; k < personalities.length; k++) {
        if (!available(0)(personalities[k])) continue;
        controls[0].select.selectedIndex = k;
        controls[0].select.onchange();
        if (shown.o !== '体操服' || shown.p !== +personalities[k].no) throw Error('Picker: ' + personalities[k].name);
      }
      $('wearLock').click();
    }""")

    # The detail view shows and can save the same illustration.
    page.wait_for_function("document.querySelector('#poster > img.full')?.getAttribute('src') === shown.src")
    shown = page.locator("#poster > img.full").get_attribute("src")
    page.tap("#mixOpen")
    assert page.locator("#detailImage img").get_attribute("src") == shown
    assert page.is_visible("#saveLook")
    page.tap("#closeBtn")

    # Comparing while a picture is still on its way keeps the comparison.
    slow = context.new_page()
    slow.route("**/*.webp", lambda route: (slow.wait_for_timeout(150), route.continue_()))
    slow.goto(site.rstrip("/") + "/?look=3&compare=1", wait_until="load")
    slow.wait_for_timeout(600)
    assert slow.locator("#poster .frame").count() == slow.evaluate("shown.slot < 0 ? 4 : 2")
    slow.close()

    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    assert not errors, errors
    browser.close()
    print(f"Verified {people} characters, {looks} outfits and {len(files)} illustrations.")
