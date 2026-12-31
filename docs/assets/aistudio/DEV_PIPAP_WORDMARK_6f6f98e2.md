# DEV:PIPAP Wordmark

![DEV:PIPAP wordmark](DEV_PIPAP_WORDMARK.svg)

[Samostatný SVG soubor](DEV_PIPAP_WORDMARK.svg) je připravený pro vložení do dalších aplikací. Následující kopírovatelný blok je jeho úplný zdroj:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="112" viewBox="0 0 520 112" role="img" aria-labelledby="dev-pipap-title">
  <title id="dev-pipap-title">[DEV:PIPAP]</title>
  <defs>
    <linearGradient id="dev-pipap-gradient" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#00f0ff" />
      <stop offset="100%" stop-color="#a855f7" />
    </linearGradient>
    <filter id="dev-pipap-glow" x="-10%" y="-35%" width="120%" height="170%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="glow" />
      <feMerge>
        <feMergeNode in="glow" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  <text x="12" y="78" fill="url(#dev-pipap-gradient)" filter="url(#dev-pipap-glow)" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace" font-size="64" font-weight="1000" letter-spacing="6.4">
    <tspan>[DEV</tspan><tspan dx="-4.48" letter-spacing="0" font-weight="1000">:</tspan><tspan dx="-4.48">PIPAP]</tspan>
  </text>
</svg>
```

SVG uses a transparent background and scales from its `520×112` viewBox. The font list has fallbacks; if the target application does not have JetBrains Mono, its first available monospace font is used.
