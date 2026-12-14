# 🍊 Trump Slingshot — Drain the Swamp!

Original physics slingshot parody game. Launch caricature Trumps from a
slingshot, smash the Fake News / Bureaucracy / Swamp towers, drain the
swamp-bot targets.

**All code, art and sound are original.** Art is drawn in canvas code,
sounds are synthesized with WebAudio, levels are original designs.
Slingshot physics is a generic game mechanic. No Angry Birds code,
assets, characters or level designs are used.

## Play
- Web: open `index.html` in any browser (or serve the folder).
- Android: download the signed APK from the [v1.1.0 release](https://github.com/SimoesCTT/trump-slingshot/releases/tag/v1.1.0)
  (landscape, offline, no permissions, no ads, no trackers, no internet).
  Release-signed (RSA-4096, cert SHA-256 `cfe5477b82f7461d3c828d5c0f98273f4f42638289a5f574429923f6d902fd02`).

## How to play
Drag the Trump back, release to launch. Dotted line shows trajectory.
Tap/click mid-flight for the special move:
- **Classic** 🍊 — HUGE SHOUT shockwave
- **Heavy** 💥 — TREMENDOUS SLAM straight down
- **Speedy** 🚀 — WINNING DASH speed boost
- **Melania** 👠 — elegance flash (area damage)
- **Vance** 🛋️ — couch bounce back into the air
- **Musk** 🚀 — rocket boost to Mars
- **RFK Jr** 💪 — raw-power dash

All characters are original canvas caricatures of public figures
(political parody), drawn in code — no photos or likeness assets.

8 levels: Fake News Tower, Swamp Fort, Bureaucracy Bridge,
The Wall (of Paperwork), Swamp Castle, Red Tape Ramparts,
Golden Escalator, Swamp Capital. Materials: glass / wood / stone / gold.
Score: block 100, swamp-bot 500, unused Trump bonus 1000.

v1.1 adds a punchline engine (40+ original parody phrases in speech
bubbles), synthesized voice-like mumble sounds (formant-filtered WebAudio
— not voice samples or recordings), crowd cheers, confetti, combos,
trails, floating score popups, a mute button, the cabinet roster
(Melania/Vance/Musk/RFK Jr.) and a different background scene per level.

## Build Android APK
`./build-apk.sh` (needs Android SDK build-tools 34 + JDK; paths configurable
via `ANDROID_SDK` / `JAVA_HOME` env vars). Default is a debug signature;
for a release build set `RELEASE_KEYSTORE`, `RELEASE_KEY_ALIAS`,
`RELEASE_STORE_PASS_FILE` and `RELEASE_KEY_PASS_FILE` (password files,
never hard-coded).

## Licence
Source-Available Licence 1.0 — see LICENSE. Political parody caricature;
not affiliated with or endorsed by Donald Trump, the Trump Organization,
Rovio, or Angry Birds.
