/**
 * The 503 page (docs/design/rechtstexte-fehlerseiten-v1, SPEC H): one self-contained document. It needs no database,
 * no Payload and no asset request, because it is shown when rendering failed. Nothing from the request goes into it.
 */
import condensedFont from "@fontsource/fira-sans-extra-condensed/files/fira-sans-extra-condensed-latin-800-normal.woff2?inline";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

import berlinBoldFont from "@/assets/fonts/Berlin-Bold.woff2?inline";
import berlinFont from "@/assets/fonts/Berlin.woff2?inline";
import berlinerFont from "@/assets/fonts/BerlinerRegular.woff2?inline";
import BerlinerBaer from "@/components/kalle/BerlinerBaer.vue";
import bearCss from "@/styles/kalle/kalle-mood-scare.scss?inline";
import pageCss from "@/styles/objects/_outage-page.scss?inline";
import tokenCss from "@/styles/tokens/_tokens.generated.scss?inline";

import logo from "../../public/favicons/favicon.svg?raw";

export const RETRY_SECONDS = 30;

const face = (family: string, url: string, weight = 400) =>
  `@font-face{font-family:"${family}";src:url(${url}) format("woff2");font-weight:${weight};font-display:swap}`;

/** The stored choice first, else the system (`light dark`), before the first paint. */
const THEME = `try{const d=localStorage.getItem("darkMode");if(d==="true"||d==="false")document.documentElement.style.colorScheme=d==="true"?"dark":"light"}catch{}`;

const COUNTDOWN = `{const n=document.querySelector("[data-countdown]");let s=${RETRY_SECONDS};n.textContent="in "+s+" Sekunden";setInterval(()=>{if(s>0)n.textContent="in "+--s+" Sekunden"},1000)}`;

const bear = async (size: number) =>
  // Its stylesheet link would need the server again: the same rules are inline above.
  (await renderToString(createSSRApp(BerlinerBaer, { mood: "scare", size }))).replace(
    /<link\b[^>]*>/g,
    "",
  );

const build = async (): Promise<string> => `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="${RETRY_SECONDS}">
<title>Hier klemmt wat. – Berliner Schnauze</title>
<style>@layer reset,tokens,objects,components;${face("Berliner", berlinerFont)}${face("Berlin", berlinFont)}${face("Berlin", berlinBoldFont, 700)}${face("Condensed", condensedFont, 800)}${tokenCss}${pageCss}${bearCss}</style>
<script>${THEME}</script>
</head>
<body class="o-outage">
<header><a class="logo" href="/"><img alt="" width="40" height="40" src="data:image/svg+xml,${encodeURIComponent(logo)}"> Berliner Schnauze</a></header>
<main>
<div class="lead">
<h1>Hier klemmt wat.</h1>
<p>Die Seite lässt sich gerade nicht laden. Das liegt an mir, nicht an dir. Sie lädt gleich von selbst neu.</p>
<p class="links"><a class="reload" href="">Jetzt neu laden</a> <a href="/">Zur Startseite</a></p>
<p class="small">Klemmt es länger? Schreib mir: <a href="mailto:mail@berliner-schnauze.wtf">mail@berliner-schnauze.wtf</a></p>
</div>
<div class="stop">
<div class="sign">
<p class="sign-head"><b>Störung</b><span>Weiterfahrt<br>in Kürze</span></p>
<p class="next"><b>Nächster Versuch</b> <span data-countdown aria-hidden="true">gleich von selbst</span><span class="hidden">in weniger als einer Minute</span></p>
</div>
<span class="post" aria-hidden="true"></span>
<div class="bear narrow">${await bear(158)}</div>
<div class="bear wide">${await bear(246)}</div>
</div>
</main>
<script>${COUNTDOWN}</script>
</body>
</html>`;

let page: Promise<string> | undefined;

/** Built once per process. */
export const outagePage = (): Promise<string> =>
  (page ??= build().catch((error: unknown) => {
    page = undefined;
    throw error;
  }));
