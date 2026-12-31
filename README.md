# Plochozemec • Webový port (PIPAP DEV)

Retro 8-bitová satirická plošinovka **„Plochozemec Dominik: Odplata Plácačkou“** věrně portovaná z privátního Android projektu do moderní webové aplikace **React + TypeScript + Tailwind CSS (Vite)**.

- **16 hlavních světů** + **6 bonusových boss arén** + **Boss Rush režim** + tajný **Arciglober**
- **10 odemykatelných 8-bitových skinů Dominika** a **9 achievementů**
- **CZ / EN lokalizace**, retro chiptune hudba (`.ogg`/`.wav` + Web Audio fallback) a haptika
- **Landscape-first responzivní design** (optimalizováno pro Samsung 915×412, 740×360, `100dvh`, `safe-area`, výzva k otočení telefonu na výšku, vícedotykové ovládání i klávesnice)
- **Lokální ukládání bez registrace a Firebase** — skóre (jen přezdívka hráče), rekordy, skiny a nastavení se ukládají do `localStorage` s možností exportu JSON zálohy
- **Vylepšená grafika bez blikání** — parallax, jemný glow, částice, šetrný režim bouřky (bez stroboskopických záblesků)

## Ovládání
- **Klávesnice:** `Šipky` / `A, D` pohyb • `Mezerník` / `W` / `Šipka nahoru` skok (i dvojitý skok) • `F` / `Enter` / `X` / `J` plácačka • `P` / `Esc` pauza
- **Dotykový displej:** levá tlačítka `◀` / `▶`, pravá tlačítka `PLÁC!` a `SKOK` (podpora simultánního dotyku)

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
   (Projekt používá relativní cesty díky `base: './'` v `vite.config.ts`, takže vše včetně fontů, obrázků a zvuku funguje i v podsložce `/plochozemec-web/`.)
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
Tento veřejný webový port **neobsahuje** žádný Android/Kotlin/Gradle kód, `google-services.json`, Firebase konfiguraci ani privátní klíče.

Vytvořeno pod značkou **PIPAP DEV**.
