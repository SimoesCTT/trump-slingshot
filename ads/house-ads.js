// House ads — F-Droid flavour ONLY.
//
// This file is inlined into the bundled index.html by build-apk.sh when
// FLAVOR=fdroid. The paid flavour never includes it (zero ad code), and the
// web build (plain index.html) never loads it.
//
// Self-served pilot rules:
//   - Creatives are bundled below as text. Nothing is fetched at runtime:
//     no ad network, no SDK, no analytics, no tracking, no identifiers.
//     The app still declares no INTERNET permission; tapping a card hands
//     the URL to the system browser like any external link.
//   - Links carry ?ref=fdroid-trump so the storefront can attribute the
//     visit in aggregate. That is the only "measurement" there is.
//   - Shown between levels, on every second Next press, never on the
//     first transition, and dismissible immediately (no timer, no lock).
"use strict";

var HOUSE_AD_REF = "fdroid-trump";

// Bundled creatives: the developer's own apps/bundles only.
var HOUSE_ADS = [
  {
    id: "android-bundle",
    emoji: "📱",
    title: "SimoesCTT Android Bundle",
    body: "Every Android app I make — games, tools, Phase instruments — in one bundle. One payment, yours forever, no subscriptions.",
    cta: "See the bundle",
    url: "https://itch.io/s/235925"
  },
  {
    id: "everything-bundle",
    emoji: "🧰",
    title: "SimoesCTT Everything Bundle",
    body: "All my Android apps plus the Linux pro tools — UniC, ferrilint, Constantine and friends. The whole workshop, one bundle.",
    cta: "See everything",
    url: "https://itch.io/s/235928"
  },
  {
    id: "linux-pro-bundle",
    emoji: "🐧",
    title: "SimoesCTT Linux Pro Bundle",
    body: "Serious Rust systems tools for Linux: a multi-target compiler, a parallel RPM auditor, a robotics platform. Benchmarks, not buzzwords.",
    cta: "See the tools",
    url: "https://itch.io/s/235927"
  },
  {
    id: "storefront",
    emoji: "🍊",
    title: "More from SimoesCTT",
    body: "Enjoying the swamp-draining? There are more games and apps where this came from — all original, all offline-friendly, no trackers.",
    cta: "Browse the store",
    url: "https://amexsimoesgmailcom.itch.io/"
  }
];

// ---- Pure selection logic (unit-tested in tests/house-ads.test.js) ----

// Append the house-ad ref to a URL, idempotently.
function withRef(url, ref) {
  ref = ref || HOUSE_AD_REF;
  if (typeof url !== "string" || url.indexOf("https://") !== 0) return null;
  if (url.indexOf("ref=" + ref) !== -1) return url;
  return url + (url.indexOf("?") === -1 ? "?" : "&") + "ref=" + ref;
}

// Frequency cap: never on the first between-level transition, then every
// second one. transitionCount is 1-based (1 = first press of Next).
function shouldShowHouseAd(transitionCount) {
  return Number.isInteger(transitionCount) && transitionCount >= 2 && transitionCount % 2 === 0;
}

// Deterministic rotation through the creatives; never repeats the previous
// card back-to-back when there is a choice. seenCount = cards shown so far.
function selectHouseAd(creatives, seenCount, lastId) {
  if (!Array.isArray(creatives) || creatives.length === 0) return null;
  var start = ((seenCount % creatives.length) + creatives.length) % creatives.length;
  for (var i = 0; i < creatives.length; i++) {
    var ad = creatives[(start + i) % creatives.length];
    if (creatives.length === 1 || ad.id !== lastId) return ad;
  }
  return creatives[start];
}

// A creative is only usable if every field is present and its link is an
// https URL that survives ref-tagging.
function isValidCreative(ad) {
  return !!ad &&
    typeof ad.id === "string" && ad.id.length > 0 &&
    typeof ad.title === "string" && ad.title.length > 0 &&
    typeof ad.body === "string" && ad.body.length > 0 &&
    typeof ad.cta === "string" && ad.cta.length > 0 &&
    withRef(ad.url) !== null;
}

var HouseAds = {
  REF: HOUSE_AD_REF,
  CREATIVES: HOUSE_ADS,
  withRef: withRef,
  shouldShow: shouldShowHouseAd,
  select: selectHouseAd,
  isValidCreative: isValidCreative
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = HouseAds;
}

// ---- DOM card (browser/WebView only; skipped under Node tests) ----

if (typeof document !== "undefined") {
  (function () {
    var transitions = 0;
    var shown = 0;
    var lastId = null;
    var bypass = false;
    var open = false;

    function proceed(nextBtn) {
      bypass = true;
      nextBtn.click();
      bypass = false;
    }

    function showCard(ad, nextBtn) {
      open = true;
      shown++;
      lastId = ad.id;

      var overlay = document.createElement("div");
      overlay.id = "house-ad-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", "House ad");
      overlay.style.cssText =
        "position:fixed;inset:0;background:rgba(10,20,40,.62);z-index:9999;" +
        "display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box";

      var card = document.createElement("div");
      card.style.cssText =
        "background:#fff;color:#123;border-radius:16px;max-width:440px;width:100%;" +
        "padding:20px 22px;box-shadow:0 12px 40px rgba(0,0,0,.4);font-family:system-ui,sans-serif;" +
        "position:relative;text-align:center";

      var label = document.createElement("div");
      label.textContent = "House ad · from the developer · no tracking";
      label.style.cssText =
        "font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#7a8794;margin-bottom:10px";
      card.appendChild(label);

      var emoji = document.createElement("div");
      emoji.textContent = ad.emoji || "🍊";
      emoji.style.cssText = "font-size:44px;line-height:1.1";
      card.appendChild(emoji);

      var title = document.createElement("div");
      title.textContent = ad.title;
      title.style.cssText = "font-size:21px;font-weight:800;margin:6px 0";
      card.appendChild(title);

      var body = document.createElement("p");
      body.textContent = ad.body;
      body.style.cssText = "font-size:15px;line-height:1.45;margin:6px 0 16px";
      card.appendChild(body);

      var cta = document.createElement("a");
      cta.href = withRef(ad.url);
      cta.textContent = ad.cta + " ↗";
      cta.style.cssText =
        "display:inline-block;background:#c0392b;color:#fff;font-weight:700;" +
        "text-decoration:none;border-radius:10px;padding:11px 20px;font-size:15px";
      card.appendChild(cta);

      var cont = document.createElement("button");
      cont.textContent = "Continue ▶";
      cont.style.cssText =
        "display:block;margin:14px auto 0;background:none;border:0;color:#2471a3;" +
        "font-weight:700;font-size:15px;cursor:pointer;padding:6px 12px";
      card.appendChild(cont);

      var close = document.createElement("button");
      close.textContent = "✕";
      close.setAttribute("aria-label", "Dismiss ad");
      close.style.cssText =
        "position:absolute;top:6px;right:10px;background:none;border:0;" +
        "font-size:20px;color:#7a8794;cursor:pointer;padding:6px";
      card.appendChild(close);

      overlay.appendChild(card);
      document.body.appendChild(overlay);

      function dismiss() {
        if (!open) return;
        open = false;
        document.removeEventListener("keydown", onKey, true);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        proceed(nextBtn);
      }
      function onKey(e) {
        if (e.key === "Escape" || e.key === "Enter") {
          e.preventDefault();
          dismiss();
        }
      }
      close.addEventListener("click", dismiss);
      cont.addEventListener("click", dismiss);
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) dismiss();
      });
      document.addEventListener("keydown", onKey, true);
      cont.focus();
    }

    function hook() {
      var nextBtn = document.getElementById("next");
      if (!nextBtn) return;
      // Capture phase: runs before the game's own Next handler, so the
      // card sits between levels. Dismissing replays the click (bypass).
      nextBtn.addEventListener("click", function (e) {
        if (bypass || open) return;
        transitions++;
        if (!shouldShowHouseAd(transitions)) return;
        var ad = selectHouseAd(HOUSE_ADS.filter(isValidCreative), shown, lastId);
        if (!ad) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        showCard(ad, nextBtn);
      }, true);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", hook);
    } else {
      hook();
    }
  })();
}
