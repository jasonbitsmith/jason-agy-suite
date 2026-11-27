# Changes in this suite copy of Agy Powertools

This folder is Agy Powertools v2.16.10 (Copyright (c) 2026 WhiteBr1ck, MIT), plus a small set of distribution patches so it can be shipped together with Jason Plus.

Upstream project: https://github.com/WhiteBr1ck/agy-powertools

## Patches

- `project.json` / `package.json`: GitHub URL points at `jasonbitsmith/jason-agy-suite`, with `suiteUpdate: "manual"`.
- `lib/updates.mjs`: in-app update checks no longer call the upstream `WhiteBr1ck/agy-powertools` releases, and never auto-install a Powertools-only package (that would split the suite).
- `lib/native-panels.js`: the About page explains this and offers a link to the suite Releases page instead of “Update now”.
- `lib/settings.mjs`: default `autoCheckUpdates` is off for new settings files.

The original `LICENSE` and `lib/vendor/` license files are unchanged.
