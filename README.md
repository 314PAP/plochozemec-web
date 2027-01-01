# Plochozemec • Webový port (PIPAP DEV)

Retro 8-bitová satirická plošinovka **„Plochozemec Dominik: Odplata Plácačkou“** věrně portovaná z privátního Android projektu do moderní webové aplikace **React + TypeScript + Tailwind CSS (Vite)**.

- **16 hlavních světů** + **6 bonusových boss arén** + **Boss Rush režim** + tajný **Arciglober**
- **10 odemykatelných 8-bitových skinů Dominika** a **9 achievementů**
- **CZ / EN lokalizace**, retro chiptune hudba (`.ogg`/`.wav` + Web Audio fallback) a haptika
- **Landscape-first responzivní design** (optimalizováno pro Samsung 915×412, 740×360, `100dvh`, `safe-area`, výzva k otočení telefonu na výšku, vícedotykové ovládání i klávesnice)
- **Lokální progress bez loginu + online žebříček** — každý hraje sám za sebe: zadání jména (1–24 znaků) je při prvním spuštění povinné (bez výchozího jména `Dominik`/`Pipap`); postup, rekordy, skiny a nastavení se ukládají odděleně per jméno v `localStorage` (klíč podle slugu) s možností přepnutí hráče v Nastavení a exportu JSON zálohy; sdílený žebříček `leaderboard_web` běží přes veřejný Firebase Firestore jen pro potvrzené jméno (bez Firebase Auth) s automatickým offline fallbackem
- **Discord-style témata rozhraní** — **Discord Dark**, **Midnight**, **Blurple**, **Light** a **Klasické** v Nastavení
- **Vylepšená grafika bez blikání** — parallax, jemný glow, částice, šetrný režim bouřky (bez stroboskopických záblesků)

## Ovládání
- **Klávesnice:** `Šipky` / `A, D` pohyb • `Mezerník` / `W` / `Šipka nahoru` skok (i dvojitý skok) • `F` / `Enter` / `X` / `J` plácačka • `P` / `Esc` pauza
- **Dotykový displej:** levá tlačítka `◀` / `▶`, pravá tlačítka `PLÁC!` a `SKOK` (podpora simultánního dotyku)

## Povinné jméno a přepínání hráčů
- **Žádný výchozí hráč:** před vstupem do menu, kampaně, Boss Rush i online žebříčku se vždy zobrazí obrazovka **„Jak se jmenuješ? / What's your name?“** s prázdným polem (`Tvoje jméno / Your name`), volbou avataru a tlačítkem **Hrát / Play** (aktivní až pro 1–24 znaků po trimu).
- **Migrace starých uložených profilů:** staré nepotvrzené profily se jménem `Dominik` / `Pipap` / host se označí jako nepotvrzené, jméno se nepoužije ani neodesílá online, a existující postup se přiřadí k prvnímu nově zadanému jménu.
- **Více hráčů na jednom zařízení:** každý hráč má vlastní klíč `plochozemec_progress_player_<slug>` v `localStorage`. V **Nastavení → Změnit jméno / Přepnout hráče** (nebo odhlášením) se načte postup zvoleného jména (nebo nový) a původní zůstane zachován.

## Online žebříček (Firebase Firestore, jen podle jména)
- **Projekt:** `plochazem-8c034` (bez Analytics, bez Firebase Auth / loginu / hesla)
- **Databáze:** `ai-studio-android-plochoze-e3ded818-4088-4fe3-808b-83aa16a726a0` (ne `(default)`)
- **Kolekce:** `leaderboard_web`
- **ID dokumentu:** slug jména hráče (`[a-z0-9-]`, bez diakritiky, max 40 znaků; prázdný slug → `p-<hash>`)
- **Povolená pole (`hasOnly`):** `name` (1–24 znaků), `score` (int `0–10 000 000`), `level` (int `0–1000`, počet splněných levelů), `avatar` (max 16 znaků), `updatedAt` (`serverTimestamp()`)
- **Pravidla (`firestore.rules`):** čtení veřejné; `create`/`update` jen validní 5polový dokument; `update` vyžaduje stejné `name` a `score >= dosavadní`; `delete` zakázáno. Existující pravidla pro `users`/`leaderboard` v konzoli zůstávají beze změny.
- **Offline fallback:** pokud je Firestore nedostupný nebo prázdný, hra bez přerušení zobrazuje lokální záznamy z `localStorage`. Firebase SDK se načítá dynamicky (lazy import), aby hra fungovala i offline.

## Lokální spuštění
```bash
npm install
npm run dev
```

## Nasazení na GitHub Pages (`main` / `docs`)
1. Spusť produkční build do složky `docs/`:
   ```bash
   npm run build:pages
   ```
   (Projekt používá relativní cesty díky `base: './'` v `vite.config.ts`, takže vše včetně fontů a zvuku funguje i v podsložce `/plochozemec-web/`.)
2. Commitni a pushni složku `docs/` do větve `main`.
3. V repozitáři na GitHubu otevři **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/docs`**.

## Nasazení na Vercel
1. Importuj repozitář `314PAP/plochozemec-web` ve Vercelu.
2. Nastavení buildu (Vercel detekuje automaticky):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Klikni **Deploy**.

## Vlastnictví & Čistota repozitáře
Tento veřejný webový port **neobsahuje** žádný Android/Kotlin/Gradle kód, `google-services.json`, serverové klíče ani Firebase Auth. Obsahuje pouze veřejnou webovou konfiguraci Firestore pro sdílený žebříček `leaderboard_web`.

Vytvořeno pod značkou **PIPAP DEV**.

