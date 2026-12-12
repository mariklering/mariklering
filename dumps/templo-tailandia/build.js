// Gera os slides do dump "templo na Tailândia" em PNG 1080x1350 (4:5).
// Uso: node build.js   →  PNGs em ./out/
// Fotos: coloque em ./fotos/ com os nomes foto1.jpg ... foto12.jpg (jpg, jpeg, png ou webp).
// Slot sem foto vira um placeholder com a sugestão do que colocar ali.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1350;
const DIR = __dirname;
const OUT = path.join(DIR, 'out');
fs.mkdirSync(OUT, { recursive: true });

// ---------- fotos ----------
const SUGESTOES = {
  1: 'você no templo, look inteiro (capa)',
  2: 'fachada / telhado dourado do templo',
  3: 'sapatos na porta do templo',
  4: 'detalhe: ombro coberto / tecido do look',
  5: 'você de costas entrando no templo',
  6: 'detalhe dourado / estátua / ornamento',
  7: 'look de corpo inteiro, cores neutras',
  8: 'pés descalços no piso do templo',
  9: 'interior do templo / luz',
  10: 'você sentada ou em silêncio',
  11: 'detalhe de mão / acessório discreto',
  12: 'paisagem / rua na Tailândia',
};
const PH_TONES = ['#b9a58a', '#a8916f', '#c2b29a', '#9d8a70', '#b4a08a', '#a6977f'];

function foto(n) {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG']) {
    const p = path.join(DIR, 'fotos', `foto${n}.${ext}`);
    if (fs.existsSync(p)) {
      const mime = ext.toLowerCase() === 'png' ? 'png' : ext.toLowerCase() === 'webp' ? 'webp' : 'jpeg';
      return { url: `data:image/${mime};base64,${fs.readFileSync(p).toString('base64')}` };
    }
  }
  return null;
}
// pos = object-position (ex.: '50% 30%') para enquadrar
function img(n, pos = '50% 50%') {
  const f = foto(n);
  if (f) return `<div class="ph"><img src="${f.url}" style="object-position:${pos}"></div>`;
  const tone = PH_TONES[n % PH_TONES.length];
  return `<div class="ph ph-empty" style="--tone:${tone}">
    <div class="ph-label"><b>FOTO ${n}</b><span>${SUGESTOES[n] || ''}</span></div></div>`;
}

// ---------- paleta (cores do templo) ----------
const CORES = {
  ouro:    { hex: '#C59A45', code: 'TH 13-0942', nome: 'ouro do templo' },
  acafrao: { hex: '#D7792A', code: 'TH 16-1350', nome: 'açafrão monge' },
  laca:    { hex: '#8E2A22', code: 'TH 19-1540', nome: 'vermelho laca' },
  marfim:  { hex: '#EDE4D3', code: 'TH 11-0507', nome: 'presença' },
};
function card(k, extra = '') {
  const c = CORES[k];
  return `<div class="card" style="--c:${c.hex};${extra}"><div class="sw"></div>
    <div class="lb"><b>MARIKLERING<sup>®</sup></b><span>${c.code}</span><i>${c.nome}</i></div></div>`;
}

// ---------- estilo ----------
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:#f4efe6;color:#0c0b0a;font-family:'Inter',sans-serif;-webkit-font-smoothing:antialiased}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.ph{position:relative;width:100%;height:100%;overflow:hidden;background:#cbbfae}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.ph-empty{background:
  radial-gradient(120% 90% at 30% 20%, rgba(255,255,255,.28), transparent 60%),
  linear-gradient(160deg, var(--tone), color-mix(in srgb, var(--tone) 70%, #3a2f24));
  display:flex;align-items:center;justify-content:center}
.ph-label{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;
  color:rgba(255,255,255,.92);padding:0 40px}
.ph-label b{font-size:22px;letter-spacing:.22em;font-weight:600;border:1.5px solid rgba(255,255,255,.7);padding:8px 16px;border-radius:40px}
.ph-label span{font-size:20px;font-weight:400;opacity:.9;max-width:420px}

.serif{font-family:'Fraunces',serif;font-optical-sizing:auto;font-weight:400;letter-spacing:-.01em}
.serif em{font-style:italic}
.kicker{font-family:'Inter',sans-serif;font-size:19px;font-weight:600;letter-spacing:.26em;text-transform:uppercase}
.handle{position:absolute;font-family:'Inter';font-size:17px;font-weight:500;letter-spacing:.18em;text-transform:uppercase}

.stack{display:flex;flex-direction:column;height:100%}
.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;width:100%;height:100%}
.cell{position:relative;overflow:hidden}

.card{width:220px;background:#fff;box-shadow:0 18px 40px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.12);padding:0 0 16px}
.card .sw{height:220px;background:var(--c)}
.card .lb{padding:14px 16px 0;display:flex;flex-direction:column;gap:2px;color:#111}
.card .lb b{font-family:'Inter';font-weight:800;font-size:19px;letter-spacing:-.01em}
.card .lb sup{font-size:9px;font-weight:600}
.card .lb span{font-family:'Inter';font-weight:600;font-size:15px}
.card .lb i{font-family:'Fraunces';font-style:italic;font-size:16px;color:#555;margin-top:2px}
`;

const page = (inner) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,300;1,9..144,400&family=Inter:wght@400;500;600;800&display=block" rel="stylesheet">
<style>${CSS}</style></head><body><div class="slide">${inner}</div></body></html>`;

// ---------- slides ----------
const slides = [];

// 1 — CAPA: foto inteira + título
slides.push(page(`
  ${img(1, '50% 35%')}
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,transparent 22%,transparent 45%,rgba(12,11,10,.82) 100%)"></div>
  <div class="handle" style="top:52px;left:60px;color:#f4efe6">@mariklering</div>
  <div class="handle" style="top:52px;right:60px;color:#f4efe6">Tailândia</div>
  <div style="position:absolute;left:60px;right:60px;bottom:84px;color:#f4efe6">
    <div class="serif" style="font-size:66px;line-height:1.06">
      fui num templo na Tailândia e a roupa me ensinou mais sobre <em>elegância</em> do que muito curso de etiqueta
    </div>
  </div>
`));

// 2 — FAIXAS (ref. New York): foto / regras / foto
slides.push(page(`
  <div class="stack">
    <div style="height:330px">${img(2, '50% 40%')}</div>
    <div style="flex:1;background:#0c0b0a;color:#f4efe6;padding:50px 64px 0;position:relative">
      <div class="kicker" style="color:#C59A45">antes de entrar</div>
      <div class="serif" style="font-size:54px;line-height:1.2;margin-top:26px">
        ombro coberto.<br>joelho coberto.<br>nada transparente.<br>legging? <em>depende do templo.</em><br>sapato fica na porta.
      </div>
      <div class="serif" style="position:absolute;left:64px;bottom:44px;font-size:30px;font-style:italic;color:rgba(244,239,230,.72)">e sim, vale pros homens também.</div>
    </div>
    <div style="height:300px">${img(3, '50% 60%')}</div>
  </div>
`));

// 3 — GRADE 2x2 (ref. outfit): lição 1
slides.push(page(`
  <div class="grid">
    <div class="cell" style="background:#f4efe6;padding:56px 46px;display:flex;flex-direction:column">
      <div class="kicker" style="color:#8E2A22">lição 1</div>
      <div class="serif" style="font-size:74px;line-height:1;margin-top:14px"><em>respeito</em></div>
      <div class="serif" style="font-size:27px;line-height:1.32;margin-top:auto">
        você não entra no espaço do outro do seu jeito. você entra do jeito que o lugar pede.
      </div>
    </div>
    <div class="cell">${img(4)}</div>
    <div class="cell">${img(5)}</div>
    <div class="cell" style="background:#0c0b0a;color:#f4efe6;padding:56px 46px;display:flex;align-items:flex-end">
      <div class="serif" style="font-size:34px;line-height:1.22">e a sua roupa é a primeira a dizer <em style="color:#C59A45">“eu sei onde estou”.</em></div>
    </div>
  </div>
`));

// 4 — PANTONE: foto + cartelas + lição 2
slides.push(page(`
  <div style="position:absolute;left:0;right:0;top:0;height:720px">${img(6, '50% 50%')}</div>
  <div style="position:absolute;left:0;right:0;top:600px;display:flex;justify-content:center;gap:34px">
    ${card('ouro', 'transform:rotate(-4deg) translateY(10px)')}
    ${card('acafrao', 'transform:rotate(1deg)')}
    ${card('laca', 'transform:rotate(5deg) translateY(14px)')}
  </div>
  <div style="position:absolute;left:64px;right:64px;bottom:62px">
    <div class="kicker" style="color:#8E2A22">lição 2</div>
    <div class="serif" style="font-size:52px;line-height:1.05;margin-top:12px">decência não é esconder o corpo. <em>é direcionar a atenção.</em></div>
    <div class="serif" style="font-size:27px;line-height:1.35;margin-top:20px;color:#3b3631">quando a roupa não grita, o ambiente fala. e lá dentro, todo mundo parecia em paz.</div>
  </div>
`));

// 5 — FAIXAS: lição 3 reverência
slides.push(page(`
  <div class="stack">
    <div style="height:380px">${img(8, '50% 60%')}</div>
    <div style="flex:1;background:#8E2A22;color:#f4efe6;padding:52px 64px;display:flex;flex-direction:column">
      <div class="kicker" style="color:#E9C98A">lição 3</div>
      <div class="serif" style="font-size:72px;line-height:1;margin-top:12px"><em>reverência</em></div>
      <div class="serif" style="font-size:29px;line-height:1.34;margin-top:auto">
        tirar o sapato é deixar a rua do lado de fora. reverência é reconhecer que existe algo maior que você ali, e deixar o corpo dizer isso <em>antes da boca.</em>
      </div>
    </div>
    <div style="height:300px">${img(9, '50% 50%')}</div>
  </div>
`));

// 6 — GRADE 2x2: lição 4
slides.push(page(`
  <div class="grid" style="grid-template-rows:780px 1fr">
    <div class="cell">${img(7, '50% 30%')}</div>
    <div class="cell">${img(10, '50% 40%')}</div>
    <div class="cell" style="grid-column:1 / 3;background:#f4efe6;padding:50px 64px">
      <div class="kicker" style="color:#8E2A22">lição 4</div>
      <div class="serif" style="font-size:58px;line-height:1.06;margin-top:14px">sua roupa fala, <em>mesmo quando você fica em silêncio.</em></div>
      <div style="display:grid;grid-template-columns:auto 1fr;column-gap:18px;row-gap:22px;margin-top:44px;align-items:baseline" class="serif">
        <span class="kicker" style="font-size:15px;color:#C59A45">ela diz</span><span style="font-size:34px;line-height:1.2">se você está <em>atenta</em> ou distraída.</span>
        <span></span><span style="font-size:34px;line-height:1.2">se você veio pra ser vista ou pra <em>estar presente.</em></span>
        <span></span><span style="font-size:34px;line-height:1.2">se você <em>honra o momento</em> ou só passou por ele.</span>
      </div>
    </div>
  </div>
`));

// 7 — FECHAMENTO + CTA
slides.push(page(`
  <div style="position:absolute;inset:0;background:#0c0b0a"></div>
  <div style="position:absolute;right:-30px;top:-20px;width:560px;height:740px;opacity:.95">${img(11, '50% 50%')}</div>
  <div style="position:absolute;left:64px;top:120px;transform:rotate(-5deg)">${card('marfim')}</div>
  <div style="position:absolute;left:64px;right:64px;top:760px;color:#f4efe6">
    <div class="serif" style="font-size:58px;line-height:1.06">toda ocasião tem um código.</div>
    <div class="serif" style="font-size:32px;line-height:1.3;margin-top:22px;color:rgba(244,239,230,.82)">quem lê o ambiente antes de se vestir não passa vergonha: <em style="color:#C59A45">ganha presença.</em></div>
    <div style="height:1px;background:rgba(244,239,230,.25);margin:44px 0 30px"></div>
    <div style="display:flex;gap:28px;font-size:25px;line-height:1.4;color:#f4efe6">
      <div style="flex:1"><div class="kicker" style="font-size:14px;color:#C59A45;margin-bottom:8px">salva</div>pra lembrar antes da próxima viagem</div>
      <div style="flex:1.3"><div class="kicker" style="font-size:14px;color:#C59A45;margin-bottom:8px">me segue</div>pra aprender a usar o poder silencioso da sua imagem</div>
    </div>
  </div>
  <div class="handle" style="left:64px;bottom:48px;color:rgba(244,239,230,.6)">@mariklering</div>
`));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (let i = 0; i < slides.length; i++) {
    await pg.setContent(slides[i], { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const f = path.join(OUT, `slide-${String(i + 1).padStart(2, '0')}.png`);
    await pg.screenshot({ path: f });
    console.log('ok', f);
  }
  // prévia em fileira (como no carrossel)
  const files = fs.readdirSync(OUT).filter(f => /^slide-\d+\.png$/.test(f)).sort();
  const thumbs = files.map(f => `<img src="data:image/png;base64,${fs.readFileSync(path.join(OUT, f)).toString('base64')}">`).join('');
  await pg.setViewportSize({ width: 1800, height: 600 });
  await pg.setContent(`<body style="margin:0;background:#e9e4dc;display:flex;flex-wrap:wrap;gap:16px;padding:24px;width:1800px">
    <style>img{width:331px;height:414px;box-shadow:0 4px 14px rgba(0,0,0,.15)}</style>${thumbs}</body>`);
  await pg.screenshot({ path: path.join(OUT, 'previa.png'), fullPage: true });
  await browser.close();
})();
