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
- `GameEngine.ts` + `GameEngineHelpers.ts` + `GameEngineSnapshot.ts` + `gameplayPolishHelpers.ts` — jádro simulace (`GameEngine`), combo násobič (`3.5 s`), magnet mincí, stoupající výška tónu při sérii, hodnocení hvězd, porovnání rekordů a součet hvězd (`MAX_TOTAL_STARS = 66`)
- `checkpointHelper.ts` — aktivace checkpointu včetně krátkého štítku `CHECKPOINT` a částicového efektu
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
- `src/fluidScale.css` + `src/ultraShort.css` + `src/index.css` — jednotný fluidní škálovací systém (`--ui-*` z `min(dvw, dvh)` a `dvh`), breakpoint `480 px` pro mřížky, samostatné ultra-krátké styly `@media (max-height: 260px)` pro `495×205`, `.title-topbar`/`.title-player-group`/`.title-pwa-actions` v normálním flow bez překryvu, bezpečný vnitřní scroll fallback, živé `visualViewport` přes `App.tsx`
- `src/pwa/usePwaLifecycle.ts` — registrace `./sw.js` jen v produkci, detekce aktualizace (`updatefound`/`waiting` → `SKIP_WAITING` + 1× reload na `controllerchange`), zachycení `beforeinstallprompt`, detekce `standalone`/`appinstalled`, dev-only listener `__pipap_test_pwa_state` (`import.meta.env.DEV`, vyřazeno z produkčního buildu)
- `scripts/generatePwaIcons.mjs` — generátor ostrých PNG ikon (192/512 any, 512 maskable se safe zone, 180 apple-touch-icon) bez externích závislostí
- `scripts/checkViewportMath.mjs` — automatický matematický test přetečení na 16 rozlišeních (včetně **`495×205`**, `915×412`, `915×360`, `740×360`, `640×360`, DeX, monitory, telefony, tablety, ultrawide)
- `tests/` (`musicTracks.test.ts`, `themePalettes.test.ts`, `uiPolishHelpers.test.ts`, `visualPolishHelpers.test.ts`, `npcBubbleHelpers.test.ts`, `audioUnlockHelpers.test.ts`, `gameplayPolishHelpers.test.ts`) — 28 jednotkových testů (`node:test`)
- `src/hudTheme.css` — sdílené kontrastní průhledné styly HUD (`--hud-offset-top`), `--touch-scale`/`--touch-opacity` proměnné dotykového ovládání, kompaktní `24 px` HUD a `34 px` dotykové kruhy pro `max-height: 260px`
- `ControlsStrip.tsx` — okamžitě viditelný přehled ovládání (menu 1 řádek i na `495×205` + neblokující nápověda při startu hry)
- `PipapDevFacebookCard.tsx` — jemně animovaný odkaz PIPAP DEV na Facebook (kompaktní varianta na `max-height: 260px`, `prefers-reduced-motion`)
- `SettingsTabPanels.tsx` + `AudioDiagnosticStrip.tsx` — 3 kompaktní záložky Nastavení bez scrollování a bez JSON zálohy (včetně inline řady témat a kompaktních posuvníků na `495×205`, live diagnostiky AudioContextu a tlačítka „Test zvuku“)
- `RelicPickupFlash.tsx` + `useAmbientStory.ts` — miniaturní neblokující záblesk relikvie pod HUD bez faktů a bez klikání
- `GameEndModal.tsx` + `GameEndStatsGrid.tsx` — pauza (včetně názvu aktuální skladby) a výsledkový modal bez scrollování (hvězdy, mince, nepřátelé, čas, porovnání s minulým rekordem, jedno kliknutí Další svět / Znovu / Žebříček / Mapa)
- `AuthScreen.tsx`, `TitleScreen.tsx` (zobrazuje celkové skóre i `★ X/66` hvězd + inline titulek na `max-height: 260px`), `WorldMapScreen.tsx`, `LeaderboardScreen.tsx`, `AchievementsScreen.tsx`, `SkinsScreen.tsx`, `BossRushScreen.tsx`, `SettingsScreen.tsx`, `GameScreen.tsx`, `useTouchMode.ts`, `devGameTestHook.ts` (dev-only `__pipap_test_victory`, vyřazeno v produkci), `gameObserverTypes.ts`
- `src/App.tsx`, `src/main.tsx` — kořen aplikace a synchronizace menu hudby (`menu` / `world_map`)
