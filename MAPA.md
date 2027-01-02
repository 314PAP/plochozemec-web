# MAPA.md — Architektura projektu `plochozemec-web` (PIPAP DEV)

Všechny zdrojové soubory v `src/` splňují limit **max 420 řádků**.

## Kořen projektu
- `index.html` — vstupní HTML (`viewport-fit=cover`, relativní `manifest.json`, iOS/Android standalone meta tagy, `apple-touch-icon.png`, `pwa-192x192.png`, PIPAP DEV metadata)
- `vite.config.ts` — Vite konfigurace (`base: './'`, port `3000`, `hmr: false`)
- `package.json` — skripty `dev`, `build`, `build:pages` (`vite build --outDir docs`), `preview`, `lint`
- `public/` — `manifest.json` (`standalone`, relativní cesty), `sw.js` (verzovaný SW, network-first HTML, bez cache pro Firebase), PNG ikony (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`), `assets/`

## `src/types/`
- `gameEntities.ts` — enumy a entity (`WorldTheme`, `PhysicsKind`, `Platform`, `Hazard`, `Collectible`, `EnemyEntity`, `Projectile`, `PlayerState`, `WeatherState`, `Particle`, `FloatingBubble`)
- `gameMeta.ts` — `LevelDefinition`, `GameSnapshot`, `GameState`, `SubMenuTab`, `DominikSkin`, `AchievementDefinition`, `GameProgressSave`, `LeaderboardEntry`, `BossRushRecord`, `AuthUser`
- `game.ts` — re-export barrel

## `src/i18n/`
- `stringsTypes.ts` — rozhraní `UiStrings`
- `stringsCs.ts` / `stringsEn.ts` — kompletní české a anglické texty UI
- `catalogs.ts` — `DOMINIK_SKINS` (10), `BOSS_RUSH_REWARD_TIERS` (4), `ACHIEVEMENTS_CATALOG` (9)
- `localeHelpers.ts` — názvy/body předmětů, schopností, bossů, `formatTimeMillis`
- `locale.ts` — singleton `GameLocale`, `strings()` a re-exporty

## `src/data/`
- `AchievementEvaluator.ts` — výpočet postupů achievementů, bonus skóre
- `progressHelpers.ts` — sanitizace `GameProgressSave`, `unlockNextStages`, `computeTotalScore`, klíče `localStorage`
- `touchControlsHelpers.ts` — nastavení dotykového ovládání (`auto`/`always`/`off`, velikost, průsvitnost) a detekce zobrazení pro dotyková zařízení vs. desktop
- `LocalProgressRepository.ts` — třída `LocalProgressRepository` (lokální profil, rekordy, žebříček, Boss Rush, `recordStoryProgress`, `updateTouchControls`, reset; bez JSON zálohy)
- `storyTypes.ts`, `storyArcWorlds1to8.ts`, `storyArcWorlds9to16.ts`, `storyArcBonus.ts`, `storyArcData.ts` — integrovaný ambientní příběh „Dominik a kotel“ (cedule do světa, přátelští NPC u trasy, fakta pro menu, relikvie, názvy bossů pro 16 světů + 6 bonus bossů, CZ/EN)

## `src/game/audio/`
- `musicTrackTypes.ts` — typy skladeb (`MusicTrackId`, `InstrumentVoice`, `AmbienceType`, `TrackConfig`), `midiToHz`, `chord`, harmonizace fanfár (`computeHarmonisedJingleNotes`)
- `musicTracksMain.ts` + `musicTracksLate.ts` + `musicTracksBonus.ts` — 25 unikátních skladeb podle biomu/situace (`menu`, `world_map`, `boss_rush`, `world_1`..`world_16`, `bonus_1`..`bonus_6`), `MUSIC_TRACKS`, `resolveTrackIdForLevel`, `getTrackDisplayTitle`
- `synthVoiceHelper.ts` — 15 nástrojových hlasů WebAudio (`playInstrumentNote` s čistým routingem `osc2 -> g2 -> filter` a harmonickým posílením basů pro reproduktor mobilu) + biomové ambientní vrstvy (`playBiomeAmbienceStep`)
- `audioUnlockHelpers.ts` — čisté pomocné funkce (`needsAudioResume`, `shouldRecreateAudioCtx`, `shouldRetryResume`, `isAudioCtxRunning`, `shouldStartMusicAfterUnlock`, `clampNextStepTime`, `sanitizeAudioVolume`, `isTestSoundExplicitlyMuted`, `AudioDiagnosticSnapshot`)
- `audioTestTone.ts` — `playAudibleTestMelody` (C5-E5-G5-C6 pro tlačítko „Test zvuku“), `playSoftUiUnlockTick` (potvrzovací tón prvního klepnutí) a `playSilentUnlockKick` s reálným `ctx.sampleRate`
- `sfxSpecs.ts` — enum `GameSoundEvent` (21), `SFX_SPECS` a `playProceduralSfx` (filtr 3200 Hz, čisté zisky pro reproduktor mobilu)
- `WarmSynthMusicEngine.ts` — procedurální WebAudio sekvencer s `DynamicsCompressorNode`, feedback delay reverbem, posíleným výstupem a vyšším cutoffem pro telefon, resyncem plánovače (`resyncSchedule()`), ztlumením při pauze a tóninově sladěnými fanfárami
- `WebSoundEngine.ts` — `SituationalMusicResolver`, `WebSoundEngine` (odemykání přes `touchend`/`pointerup`/`click`/`keydown` bez `resumeInFlight` deadlocku, obnova při `closed`, `playTestTone()`, `getDiagnostic()`, `visibilitychange`), `WebHapticEngine`

## `src/game/engine/`
- `WorldPhysics.ts`, `FloorCollisionDetector.ts`, `DominikMovementPhysics.ts`, `PhysicsManager2D.ts`, `GameFeelSystems.ts`, `ParticleEmitter.ts`, `WeatherManager.ts`, `SwatterCombatDetector.ts`, `ScoreBossEncounterManager.ts`
- `EnemyStrategies.ts` + `BossStrategies.ts` + `BossStrategiesLate.ts` — AI běžných Globerů i všech 7 bossů
- `GameCombatSystems.ts` + `GameCombatCollectibles.ts` — vyhodnocení plácačky, odrazy, parry, sběr relikvií, částice
- `GameWorldSystems.ts` — pohyb plošin, nepřátel, projektilů
- `GameEngine.ts` + `GameEngineHelpers.ts` + `GameEngineSnapshot.ts` — jádro simulace (`GameEngine`)
- `GameStateManager.ts` — automat stavů obrazovek a Boss Rush fronty
- `FlatEarthSatire.ts` + `satireQuotes.ts` + `satireCollectibles.ts` — satirické hlášky CZ/EN
- `LevelFactory.ts` + `levels/` (`campaignHelpers.ts`, `campaignLevelsA/B/C.ts`, `campaignLevels.ts`, `bonusLevels.ts`, `levelLocalizationsEn.ts`) — všech 16 světů a 6 bonus bossů

## `src/game/graphics/`
- `PixelArtSprites.ts` + `spriteEnemies.ts` + `spriteCollectibles.ts` + `spriteDominik.ts` — ASCII pixel-art matice → offscreen canvas cache
- `DominikRenderer.tsx` + `DominikSkinFlair.ts` + `characterExpressiveness.ts` — vykreslení Dominika s kontrastní obrysovou září, efekty skinů a plácačky + `DominikSpriteCanvas`
- `themePalettes.ts` — 22 odlišných atmosférických palet pro všechny `WorldTheme` (nebe, barvy plošin, mlha, `thumbnailStops`)
- `biomeAmbientEffects.ts` + `biomeDecorDrawers.ts` + `biomeLandmarkProps.ts` — částice atmosféry (pyl, sníh, kapky, data, jiskry), biomové dekorace a orientační rekvizity bezpečně mimo pasti
- `npcBubbleState.ts` — `ProximityBubbleTracker` (TTL auto-fade pro NPC bubliny i ambientní cedule, skrytí po odchodu, reset až za `resetRadiusPx`)
- `signLayoutHelpers.ts` — filtrování překrývajících se cedulí, výpočet rámečků cedulí a NPC bublin bez kolize s hráčem a s `bottomClearancePx` nad dotykovými tlačítky
- `visualPolishHelpers.ts` — uzemněné kontaktní stíny pod mincemi/nepřáteli (`findGroundBelowRect`), šetrný `calmPulse` (`prefers-reduced-motion`, limit proti blikání), siluety biomů pro karty světů a barva přechodové clony
- `GameBackdropRenderer.ts` + `paintedWorldRenderer.ts` + `ambientStoryDrawer.ts` + `skyDrawers.ts` + `weatherOverlayDrawer.ts` + `worldPropDrawers.ts` — parallax pozadí (deduplikovaná polární záře, `reducedMotion` napříč oblohou), klidnější boss horizont + vstupní pylony arény, čitelnější hrany plošin a pasti bez blikání, checkpoint fajfka, ambientní cedule a NPC v dosahu s auto-fade nad dotykovým ovládáním
- `GameCanvas.tsx` + `GameEntityDrawers.ts` + `GameOverlayDrawers.ts` — hlavní responzivní DPR canvas, předání výšky zóny dotykových tlačítek, uzemněné stíny, hladké částicové prstence s 8bit odlesky (`prefers-reduced-motion` kompatibilní)

## `src/components/`, `src/screens/` a `tests/`
- `ArcadeUiComponents.tsx` + `FlatEarthArtwork.tsx` — `PipapDevBadge`, `RotatePhoneOverlay`, `RetroArcadeBackdrop` s polární září (`.aurora-drift`), `DailyFactTickerCard`, `ArcadeStarsRow`, `PrivacyPolicyDialog`, `PixelSpritePreview`, `ErrorBoundary`, vektorové ilustrace desky
- `TouchGamepadOverlay.tsx` — kompaktní průhledná rohová dotyková tlačítka (auto-hide na desktopu s myší/klávesnicí, volitelný režim, velikost a průsvitnost, safe-area)
- `GameHudBar.tsx` — tenký kontrastní HUD proužek (36 px na mobilu, 40 px na desktopu, čitelné ikony + čísla, výrazné tlačítko pauzy, tenký boss bar s příběhovým názvem bosse)
- `src/fluidScale.css` + `src/index.css` — jednotný fluidní škálovací systém (`--ui-*` z `min(dvw, dvh)` a `dvh`, `.fluid-stack-fill`, `.title-topbar`/`.title-player-group`/`.title-pwa-actions` v normálním flow bez překryvu, 5sloupcový `.title-secondary-grid` od `500 px`, bezpečný vnitřní scroll `.fluid-panel`/`.fluid-modal-card` a `.ui-scroll` jako fallback, živé `visualViewport` přes `App.tsx`, `.aurora-drift`, `.play-cta-sheen`)
- `src/pwa/usePwaLifecycle.ts` — registrace `./sw.js` jen v produkci, detekce aktualizace (`updatefound`/`waiting` → `SKIP_WAITING` + 1× reload na `controllerchange`), zachycení `beforeinstallprompt`, detekce `standalone`/`appinstalled`, dev-only listener `__pipap_test_pwa_state` (`import.meta.env.DEV`, vyřazeno z produkčního buildu)
- `scripts/generatePwaIcons.mjs` — generátor ostrých PNG ikon (192/512 any, 512 maskable se safe zone, 180 apple-touch-icon) bez externích závislostí
- `scripts/checkViewportMath.mjs` — automatický matematický test přetečení na 15 rozlišeních (včetně `915×412`, `915×360`, `740×360`, `640×360`, DeX, monitory, telefony, tablety, ultrawide)
- `tests/musicTracks.test.ts` + `tests/themePalettes.test.ts` + `tests/uiPolishHelpers.test.ts` + `tests/visualPolishHelpers.test.ts` + `tests/npcBubbleHelpers.test.ts` + `tests/audioUnlockHelpers.test.ts` — jednotkové testy (`node:test`) pro 25 skladeb, 22 palet, layout cedulí/bublin, TTL auto-fade nad ovládáním, mobilní odemykání zvuku, adaptivní dotykové ovládání, stíny, `calmPulse` a siluety biomů
- `src/hudTheme.css` — sdílené kontrastní průhledné styly HUD, `--touch-scale`/`--touch-opacity` proměnné dotykového ovládání, klidný fade-in přechod mezi světy (`.level-enter-veil`) a animace karty PIPAP DEV
- `ControlsStrip.tsx` — okamžitě viditelný přehled ovládání (menu i neblokující nápověda při startu hry)
- `PipapDevFacebookCard.tsx` — jemně animovaný odkaz PIPAP DEV na Facebook (min. 56 px, `prefers-reduced-motion`, bez oříznutí horních tahů písma)
- `SettingsTabPanels.tsx` + `AudioDiagnosticStrip.tsx` — 3 kompaktní záložky Nastavení bez scrollování a bez JSON zálohy (včetně nastavení dotykového ovládání, live diagnostiky AudioContextu a tlačítka „Test zvuku“)
- `RelicPickupFlash.tsx` + `useAmbientStory.ts` — miniaturní neblokující záblesk relikvie pod HUD bez faktů a bez klikání
- `GameEndModal.tsx` — pauza (včetně názvu aktuální skladby) a výsledkový modal bez scrollování
- `AuthScreen.tsx`, `TitleScreen.tsx`, `WorldMapScreen.tsx` (3 taby + `.ui-scroll` + mini biomové gradient pruhy a fakta v kartách), `LeaderboardScreen.tsx` (5/str), `AchievementsScreen.tsx` (6/str + `.ui-scroll`), `SkinsScreen.tsx` (5/str + `.ui-scroll`), `BossRushScreen.tsx` (Arény/Odměny), `SettingsScreen.tsx` (`justify-start` bez oříznutí při scrollu), `GameScreen.tsx`, `gameObserverTypes.ts`
- `src/App.tsx`, `src/main.tsx` — kořen aplikace a synchronizace menu hudby (`menu` / `world_map`)
