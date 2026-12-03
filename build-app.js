// Builds app/index.html from the shared app source (same page as the Claude artifact and Android app).
const fs=require("fs"),path=require("path");
const src=process.argv[2];
const body=fs.readFileSync(src,"utf8");
const head=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0e1a2e">
<meta name="description" content="Log your five daily prayers, get prayer-time alarms, and see weekly, monthly and yearly charts.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="../img/favicon.png">
<link rel="apple-touch-icon" href="../img/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0;font:14px system-ui,-apple-system,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>
</head><body>`;
const tail=`<script>if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));</script></body></html>`;
fs.writeFileSync(path.join(__dirname,"app/index.html"),head+body+tail);
console.log("app/index.html written");
