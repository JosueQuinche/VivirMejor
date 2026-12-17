// Genera dist-preview/vivir-mejor.html: la vista previa de la app en un solo archivo,
// con dos vistas en la misma página: Web (pantalla completa) y Celular (marco de teléfono).
// En un celular de verdad la app ocupa toda la pantalla. Abre con #celular para empezar en esa vista.
// Toma dist-preview/index.html (npm run build:preview) y lo incrusta con srcdoc.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('../dist-preview/', import.meta.url))
const app = readFileSync(dir + 'index.html', 'utf8')
const srcdoc = app.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const avance = process.env.VITE_AVANCE === '50' ? 50 : 100
const completo = avance === 100

const page = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Vivir Mejor · ${completo ? 'vista previa' : 'primer avance'}</title>
<meta name="claude:search" content="Vista previa navegable de la app web Vivir Mejor, de pausas activas para el trabajo de oficina. Un botón cambia entre la vista web a pantalla completa y la vista dentro de un marco de teléfono; en el celular ocupa toda la pantalla. Incluye diagnóstico, rutinas guiadas con temporizador, videos, progreso, recordatorios y panel del equipo. Prototipo, maqueta web y móvil." />
<style>
:root{color-scheme:dark;--bg:#06302e;--ink:#e9f6f2;--soft:#9fcfc4;--mint:#5fd3b8}
*{box-sizing:border-box;min-width:0}
html,body{height:100%;margin:0}
body{display:flex;flex-direction:column;background:radial-gradient(120% 90% at 70% 40%,#0d4a45 0%,var(--bg) 55%,#041f1e 100%);color:var(--ink);
  font:16px/1.55 'Plus Jakarta Sans',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;overflow:hidden}
.tool{flex:none;display:flex;align-items:center;gap:16px;min-height:56px;padding:8px max(2vw,16px);background:#041f1e;border-bottom:1px solid #12403b}
.tool .mark{margin:0;font-size:16px}
.tool .mark i{width:30px;height:30px;border-radius:8px}
.meter{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--soft)}
.meter b{color:var(--ink);font-weight:700}
.meter span{width:96px;height:8px;border-radius:4px;background:#12403b;overflow:hidden}
.meter span::after{content:'';display:block;height:100%;width:var(--p);background:var(--mint);border-radius:4px}
.views{margin-left:auto;display:flex;padding:4px;border-radius:12px;background:#0b2f2c;border:1px solid #12403b}
.views button{display:flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border:0;border-radius:9px;background:none;color:var(--soft);font:600 14px/1 inherit;font-family:inherit;cursor:pointer}
.views button:hover{color:var(--ink)}
.views button[aria-pressed=true]{background:var(--mint);color:#06302e}
button:focus-visible{outline:3px solid #ffd36b;outline-offset:2px}
main{flex:1;min-height:0;width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:clamp(24px,5vw,80px);
  max-width:1240px;margin:0 auto;padding:20px max(5vw,16px)}
/* Vista web: la app a pantalla completa debajo de la barra. */
[data-view=web] main{display:block;max-width:none;padding:0}
[data-view=web] .copy,[data-view=web] .bar,[data-view=web] .island,[data-view=web] .home{display:none}
[data-view=web] .slot{width:100%!important;height:100%!important}
[data-view=web] .phone{position:static;width:100%;height:100%;padding:0;border-radius:0;box-shadow:none;transform:none!important;background:none}
[data-view=web] .screen{width:100%;height:100%;border-radius:0}
[data-view=web] iframe{width:100%;height:100%}
.copy{max-width:440px;justify-self:end}
.mark{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;margin-bottom:28px}
.mark i{width:36px;height:36px;border-radius:10px;background:var(--mint);display:grid;place-items:center}
h1{font-size:clamp(32px,4vw,48px);line-height:1.05;margin:0 0 16px;font-weight:800;letter-spacing:-.02em}
p{margin:0 0 14px;color:var(--soft);max-width:38ch}
small{display:block;margin-top:22px;font-size:13px;color:var(--soft);opacity:.85}
.slot{position:relative}
.phone{position:absolute;left:0;top:0;width:414px;height:868px;padding:12px;border-radius:64px;transform-origin:0 0;
  background:linear-gradient(145deg,#2b3534,#0e1413 60%,#1d2524);
  box-shadow:inset 0 0 0 2px #46524f,inset 0 0 0 5px #0a0f0e,0 40px 80px -20px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.04)}
.screen{position:relative;width:390px;height:844px;border-radius:52px;overflow:hidden;background:#0f1f1e;display:flex;flex-direction:column}
.bar{height:50px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 46px;
  font:600 15px/1 -apple-system,system-ui,sans-serif;color:var(--barInk,#fff);background:var(--barBg,#0f1f1e)}
.bar svg{display:block}
.icons{display:flex;gap:6px;align-items:center}
.island{position:absolute;top:11px;left:50%;width:122px;height:35px;margin-left:-61px;border-radius:20px;background:#000;z-index:2}
iframe{display:block;width:390px;flex:1;border:0;background:#fff}
.home{height:30px;flex:none;display:grid;place-items:center;background:var(--nav,#fff)}
.home::after{content:'';width:134px;height:5px;border-radius:3px;background:var(--ind,#111)}
@media(max-width:560px){.meter{display:none}}
@media(prefers-reduced-motion:no-preference){.views button{transition:background .15s,color .15s}}
@media(max-width:760px){
  .tool{display:none}
  main{display:block;padding:0}
  .copy{display:none}
  .slot{width:100%!important;height:100%!important}
  .phone{position:static;width:100%;height:100%;padding:0;border-radius:0;box-shadow:none;transform:none!important;background:none}
  .screen{width:100%;height:100%;border-radius:0}
  .bar,.island,.home{display:none}
  iframe{width:100%;height:100%}
}
</style>
</head>
<body data-view="web">
<header class="tool">
  <div class="mark"><i><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06302e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="2"/><path d="M5 9l7 1.5L19 9M12 10.5V15m0 0-3.5 6M12 15l3.5 6"/></svg></i>Vivir Mejor</div>
  ${completo ? '<div class="meter">Vista previa</div>' : `<div class="meter"><span aria-hidden="true" style="--p:${avance}%"></span>Primer avance <b>${avance} %</b></div>`}
  <div class="views" role="group" aria-label="Elegir vista">
    <button type="button" id="v-web" aria-pressed="true"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>Web</button>
    <button type="button" id="v-cel" aria-pressed="false"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>Celular</button>
  </div>
</header>
<main>
  <div class="copy">
    <div class="mark"><i><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06302e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="2"/><path d="M5 9l7 1.5L19 9M12 10.5V15m0 0-3.5 6M12 15l3.5 6"/></svg></i>Vivir Mejor</div>
    <h1>Así se ve en el celular</h1>
    <p>Pausas activas de 5 a 15 minutos para el trabajo de oficina. Toca y navega dentro del teléfono como si fuera la app real.</p>
    <p>${completo ? 'Prueba el diagnóstico, sigue una rutina guiada con temporizador, mira los videos, revisa tu progreso, programa tus recordatorios o entra al panel del equipo.' : 'En este primer avance prueba el diagnóstico, la biblioteca y una rutina guiada con temporizador. Cuentas, progreso, recordatorios y panel llegan en el segundo avance.'}</p>
    <small>Solo vista: los datos son de ejemplo y se guardan solo en este navegador. Desde un celular, esta página ocupa toda la pantalla.</small>
  </div>
  <div class="slot" id="slot">
    <div class="phone" id="phone">
      <div class="screen">
        <div class="island" aria-hidden="true"></div>
        <div class="bar" aria-hidden="true"><span id="clock">9:41</span><span class="icons">
          <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
          <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4 10.4 10.4 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4a6.6 6.6 0 0 0-4.7 1.8l1.3 1.3C5.5 6.3 6.7 5.8 8 5.8Zm0 3.5c-.5 0-1 .2-1.3.5L8 11.6l1.3-1.8c-.3-.3-.8-.5-1.3-.5Z"/></svg>
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="currentColor" opacity=".45"/></svg>
        </span></div>
        <iframe id="app" title="App Vivir Mejor" srcdoc="${srcdoc}"></iframe>
        <div class="home" id="home" aria-hidden="true"></div>
      </div>
    </div>
  </div>
</main>
<script>
{
  const slot = document.getElementById('slot'), phone = document.getElementById('phone')
  const home = document.getElementById('home'), app = document.getElementById('app')
  const fit = () => {
    const s = Math.min(1, (innerHeight - 96) / 868, (innerWidth - 32) / 414)
    phone.style.transform = 'scale(' + s + ')'
    slot.style.width = 414 * s + 'px'
    slot.style.height = 868 * s + 'px'
  }
  addEventListener('resize', fit)
  fit()
  if (location.hash === '#celular') document.body.dataset.view = 'celular'
  const tick = () => {
    const d = new Date()
    document.getElementById('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')
  }
  tick()
  setInterval(tick, 15000)
  // Las franjas superior e inferior toman los colores de la app (modo claro u oscuro).
  const sync = () => {
    try {
      const cs = getComputedStyle(app.contentDocument.body)
      const screen = home.parentElement.style
      screen.setProperty('--nav', cs.backgroundColor)
      screen.setProperty('--ind', cs.color)
      // La barra de estado continúa la franja oscura de "Vista previa" de la app.
      screen.setProperty('--barBg', cs.color)
      screen.setProperty('--barInk', cs.backgroundColor)
    } catch (e) {}
  }
  // Cambiar de vista solo cambia tamaños: la app no se recarga y conserva dónde estabas.
  const btnWeb = document.getElementById('v-web'), btnCel = document.getElementById('v-cel')
  const setView = (view) => {
    document.body.dataset.view = view
    btnWeb.setAttribute('aria-pressed', String(view === 'web'))
    btnCel.setAttribute('aria-pressed', String(view === 'celular'))
    try { app.contentDocument.documentElement.classList.toggle('vm-phone', view === 'celular') } catch (e) {}
    fit()
  }
  btnWeb.addEventListener('click', () => setView('web'))
  btnCel.addEventListener('click', () => setView('celular'))
  setView(document.body.dataset.view)
  app.addEventListener('load', () => {
    sync()
    try {
      // Dentro del marco el scroll es táctil: sin barra de desplazamiento, como en un teléfono.
      const st = app.contentDocument.createElement('style')
      st.textContent = '@media (hover:hover){html.vm-phone{scrollbar-width:none}html.vm-phone::-webkit-scrollbar{display:none}}'
      app.contentDocument.head.appendChild(st)
    } catch (e) {}
    setView(document.body.dataset.view)
    try {
      const themeObserver = new MutationObserver(sync)
      themeObserver.observe(app.contentDocument.documentElement, { attributes: true, attributeFilter: ['class'] })
    } catch (e) {}
  })
}
</script>
</body>
</html>
`
writeFileSync(dir + 'vivir-mejor.html', page)
console.log('dist-preview/vivir-mejor.html', (page.length / 1024).toFixed(0), 'kB')
