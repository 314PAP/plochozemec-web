# MAPA.md — Architektura projektu `plochozemec-web` (PIPAP DEV)

Všechny zdrojové soubory v `src/` splňují limit **max 420 řádků**.

## Kořen projektu
- `index.html` — vstupní HTML (`viewport-fit=cover`, relativní ikona, PIPAP DEV metadata)
- `vite.config.ts` — Vite konfigurace (`base: './'`, port `3000`, `hmr: false`)
- `package.json` — skripty `dev`, `build`, `build:pages` (`vite build --outDir docs`), `preview`, `lint`
- `public/` — statické assety: `fonts/` (`silkscreen.ttf`, `space_grotesk.ttf`), `images/`, `audio/` (`.ogg`, `.wav`), `levels/world_1.json`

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
- `LocalProgressRepository.ts` — třída `LocalProgressRepository` (lokální profil, rekordy, žebříček, Boss Rush, `recordStoryProgress`, reset; bez JSON zálohy)
- `storyTypes.ts`, `storyArcWorlds1to8.ts`, `storyArcWorlds9to16.ts`, `storyArcBonus.ts`, `storyArcData.ts` — integrovaný příběh „Dominik a kotel“ (dialogy, fakta k checkpointům, relikvie, názvy bossů pro 16 světů + 6 bonus bossů, CZ/EN)

## `src/game/audio/`
- `WebSoundEngine.ts` — `GameSoundEvent` (21), `GameMusicSituation` (9), `SituationalMusicResolver`, `WebSoundEngine` (relativní `./audio/`), `WebHapticEngine`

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
- `DominikRenderer.tsx` + `DominikSkinFlair.ts` — vykreslení Dominika, efektů skinů a plácačky + náhledová komponenta `DominikSpriteCanvas`
- `GameBackdropRenderer.ts` + `themePalettes.ts` + `skyDrawers.ts` + `weatherOverlayDrawer.ts` + `worldPropDrawers.ts` — parallax pozadí, šetrné počasí bez blikání, plošiny, pasti, portál
- `GameCanvas.tsx` + `GameEntityDrawers.ts` + `GameOverlayDrawers.ts` — hlavní responzivní DPR canvas

## `src/components/` a `src/screens/`
- `ArcadeUiComponents.tsx` — `PipapDevBadge`, `RotatePhoneOverlay`, `RetroArcadeBackdrop`, `DailyFactTickerCard`, `ArcadeStarsRow`, `PrivacyPolicyDialog`, `PixelSpritePreview`, `ErrorBoundary`
- `TouchGamepadOverlay.tsx` — kompaktní průhledná rohová dotyková tlačítka (52–60 px, ~28 % opacity, rozšířený hit area, ikony, safe-area)
- `GameHudBar.tsx` — jeden tenký průhledný HUD proužek (36 px na mobilu, 40 px na desktopu, ikony + čísla, tenký boss bar s příběhovým názvem bosse)
- `src/fluidScale.css` — jednotný fluidní škálovací systém (`--ui-*` z `min(dvw, dvh)` a `dvh`, bez pevných px pro výšky menu, živé `visualViewport` přes `App.tsx`)
- `scripts/checkViewportMath.mjs` — automatický matematický test přetečení na 14 rozlišeních (DeX, monitory, telefony, tablety, ultrawide, short-wide)
- `src/hudTheme.css` — sdílené průhledné styly HUD, dotykového ovládání a animace karty PIPAP DEV
- `ControlsStrip.tsx` — okamžitě viditelný přehled ovládání (menu i neblokující nápověda při startu hry)
- `PipapDevFacebookCard.tsx` — jemně animovaný odkaz PIPAP DEV na Facebook (min. 56 px, `prefers-reduced-motion`)
- `SettingsTabPanels.tsx` — 3 kompaktní záložky Nastavení bez scrollování a bez JSON zálohy
- `StoryDialogueOverlay.tsx` — znovupoužitelný in-game dialog (1 replika najednou, štítek Pozorování/Model/Výklad/Víra/Příběh, Další + Přeskočit >=56 px)
- `CheckpointFactToast.tsx` — neblokující auto-fading toast pod horním HUD pro fakta z checkpointů a sebrané relikvie
- `useStoryDialogue.ts` — hook pro řízení herních scén (`start`/`boss`/`end`), toastů a ukládání `storySeenIds`/`storyCollectibleIds`
- `GameEndModal.tsx` — pauza a výsledkový modal bez scrollování (včetně zobrazení získané příběhové relikvie a Boss Rush)
- `AuthScreen.tsx`, `TitleScreen.tsx`, `WorldMapScreen.tsx` (3 taby: 1–8 / 9–16 / Bonus), `LeaderboardScreen.tsx` (stránkování 5/str), `AchievementsScreen.tsx` (6/str), `SkinsScreen.tsx` (5/str), `BossRushScreen.tsx` (2 taby: Arény/Odměny), `SettingsScreen.tsx` (vycentrované), `GameScreen.tsx`, `gameObserverTypes.ts`
- `src/App.tsx`, `src/main.tsx` — kořen aplikace
