// Unit tests for the F-Droid house-ad selection logic.
// Run: node --test tests/house-ads.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const HouseAds = require("../ads/house-ads.js");

test("withRef appends ?ref=fdroid-trump to a bare URL", () => {
  assert.equal(
    HouseAds.withRef("https://itch.io/s/235925"),
    "https://itch.io/s/235925?ref=fdroid-trump"
  );
});

test("withRef uses & when the URL already has a query string", () => {
  assert.equal(
    HouseAds.withRef("https://example.com/x?a=1"),
    "https://example.com/x?a=1&ref=fdroid-trump"
  );
});

test("withRef is idempotent", () => {
  const once = HouseAds.withRef("https://itch.io/s/235925");
  assert.equal(HouseAds.withRef(once), once);
});

test("withRef rejects non-https and non-string URLs", () => {
  assert.equal(HouseAds.withRef("http://itch.io/s/235925"), null);
  assert.equal(HouseAds.withRef("javascript:alert(1)"), null);
  assert.equal(HouseAds.withRef(""), null);
  assert.equal(HouseAds.withRef(null), null);
  assert.equal(HouseAds.withRef(undefined), null);
});

test("shouldShow: never first transition, then every second", () => {
  assert.equal(HouseAds.shouldShow(0), false);
  assert.equal(HouseAds.shouldShow(1), false);
  assert.equal(HouseAds.shouldShow(2), true);
  assert.equal(HouseAds.shouldShow(3), false);
  assert.equal(HouseAds.shouldShow(4), true);
  assert.equal(HouseAds.shouldShow(8), true);
  assert.equal(HouseAds.shouldShow(9), false);
});

test("shouldShow rejects junk input", () => {
  assert.equal(HouseAds.shouldShow(-2), false);
  assert.equal(HouseAds.shouldShow(2.5), false);
  assert.equal(HouseAds.shouldShow("2"), false);
  assert.equal(HouseAds.shouldShow(NaN), false);
});

test("select rotates deterministically through all creatives", () => {
  const ads = HouseAds.CREATIVES;
  const ids = [0, 1, 2, 3, 4, 5].map((n) => HouseAds.select(ads, n, null).id);
  assert.deepEqual(ids, [ads[0].id, ads[1].id, ads[2].id, ads[3].id, ads[0].id, ads[1].id]);
});

test("select never repeats the previous card back-to-back", () => {
  const ads = HouseAds.CREATIVES;
  let last = null;
  for (let shown = 0; shown < 40; shown++) {
    const ad = HouseAds.select(ads, shown, last);
    assert.notEqual(ad.id, last, `repeat at shown=${shown}`);
    last = ad.id;
  }
  // Even if rotation lands on lastId, it advances to the next creative.
  assert.equal(HouseAds.select(ads, 0, ads[0].id).id, ads[1].id);
});

test("select handles empty / single-creative lists", () => {
  assert.equal(HouseAds.select([], 0, null), null);
  assert.equal(HouseAds.select(null, 0, null), null);
  const only = [HouseAds.CREATIVES[0]];
  assert.equal(HouseAds.select(only, 5, only[0].id).id, only[0].id);
});

test("every bundled creative is valid and ref-tagged https", () => {
  assert.ok(HouseAds.CREATIVES.length >= 3);
  const ids = new Set();
  for (const ad of HouseAds.CREATIVES) {
    assert.ok(HouseAds.isValidCreative(ad), `invalid creative: ${ad.id}`);
    assert.ok(!ids.has(ad.id), `duplicate id: ${ad.id}`);
    ids.add(ad.id);
    assert.ok(HouseAds.withRef(ad.url).endsWith("ref=fdroid-trump"));
  }
});

test("isValidCreative rejects broken creatives", () => {
  assert.equal(HouseAds.isValidCreative(null), false);
  assert.equal(HouseAds.isValidCreative({}), false);
  assert.equal(
    HouseAds.isValidCreative({ id: "x", title: "t", body: "b", cta: "c", url: "http://x.example" }),
    false
  );
  assert.equal(
    HouseAds.isValidCreative({ id: "x", title: "", body: "b", cta: "c", url: "https://x.example" }),
    false
  );
});
