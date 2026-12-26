# Popeye Breaker — Harbor Breaker v1.1.0
A colorful original 3D brick-breaking game with Popeye in a painted lifeboat, a bouncing ball and cargo crates. The v1.1 redesign follows the user's own Popeye Marble 1.1.1 and Popeye Road design language, and the mechanics of their Popeye Brick.

## Complete game
- **Endless stages.** The original 30 board geometries and durability are unchanged. New seeded boards continue from stage 31; six themed ports rotate, every fifth board is a captain challenge, and the ball speed, density and metal-brick difficulty progressively increase with sensible bounds. Every block can be broken; no sealed-away indestructible crates. The paginated stage selector never displays any finite total.
- **Nine gifts:** wide plank, multiball, slower ball, extra life, anchor catch, piercing fire, one-use net, spinach refill and sea spray. Golden treasure crates have extra coins and a power drop; marked barrels chain adjacent damage. Spinach briefly pierces crates and widens the plank. Score/coins/stars are recorded. The optional safety net and anti-stall angle nudge protect fair play without auto-solving.
- **Controls:** drag on the actual deck, or hold large left/right buttons. Launch separately; spinach is a dedicated action. PC: A/D or arrows, Z/Enter launch, Space spinach, P/Esc pause, O fullscreen. Touch buttons visible on PC too.
- **3D style:** painted wood, turquoise animated waves, decorative buoys, flags and lighthouses, bright varied crate materials, skinned Popeye steering a skiff, visible power symbols and particles, live 3D character in home and wardrobe. The title uses lettering over the live scene, not a framed cover card. Loading is a genuine portrait game frame colored left to right.
- **Wardrobe:** 10 suits, 8 shirt colors, 8 balls, 5 trails. Preview live, equip owned items. Buy with earned coins or accumulate voluntarily watched rewarded ads; negative price items are optional ad-only cosmetics. Existing owned outfit IDs and heart upgrades from v1.0.x migrate.
- **Six permanent skills:** additional hearts, magnet for falling gifts, extra spinach, wider starting paddle, +15 seconds per upgrade, one starting safety net. Upgrades cost coins or three completed opt-in ad watches. All six affect simulation, not just labels.
- **Lucky chest:** one free guaranteed prize each local calendar day plus up to six optional rewarded spins, with displayed current odds (initially 55% coins, 7% new item, 25% item progress, 13% skill progress; unavailable categories become coin rewards). Saved counters survive restarts.
- **Optional ads:** continue the current board (up to twice), double completed-stage coin earnings (once), +1 spinach in pause (once per attempt), +30 seconds near timeout in pause (once), wardrobe/skill progress and daily chest. Rewards require the SDK earned event, never a tap or dismissal. Web simulations are clearly labeled and not live ads. Existing free-first-two-stage / 110s gap / 60s post-reward quiet rules retained. Native ad readiness retries 30s to 5m, and consent/foreground sound behavior preserved. Original Android/iOS app and ad-unit IDs unchanged; no banner IDs fabricated.
- **UI:** Road-style Sign/Lilita One, glossy buttons, cream panels, top speaker/coin bar, language globe with 16 supported language choices (en-US, tr-TR, es-ES, fr-FR, de-DE, pt-BR, ru-RU, id, vi, ja-JP, zh-CN, ko-KR, hi-IN, ar, bn-BD, ur). Game-specific instructions and powers localized, ar/ur panels right-to-left. First launch uses supported device language. Speaker cycles music + effects → effects only → mute → music + effects; setting persists. Background and ads mute all game sound.

## Run
```sh
npm ci
npm run build
npm test
node tools/standalone.mjs
```
Serve web/ over HTTP, or generate the standalone HTML for offline use. The actual 3D renderer and game use the existing user-owned sailor head/body models. No copied external game layouts or recognizable music. The existing procedural audio was retained; new effects use isolated original game cues. Font reused from Jawk's Marble; license at web/assets/font/OFL.txt.

## Validation and release
Automated simulation tests cover legacy boards, seeded high-index boards, deterministic level geometry, reward/skill/chest state migration and new power mechanics. Real-device native ad delivery, iOS/Android rendering and broad manual gameplay require user verification. **No APK/AAB or store submission was performed.** Prior to requesting an AAB, manually check the 16 languages, multiple portrait screen sizes, advertising consent/device delivery, versionName and package ID. Verify app-ads.txt and actual store policy declarations separately.
