// Gera as 7 imagens do carrossel (dump) "templo na Tailândia" em PNG 1080x1350 (4:5).
// Uso: node build.js   →  PNGs em ./out/  (fotos em ./fotos/)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1350;
const DIR = __dirname;
const OUT = path.join(DIR, 'out');
fs.mkdirSync(OUT, { recursive: true });

const cache = {};
function src(nome) {
  if (!cache[nome]) cache[nome] = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'fotos', nome + '.jpg')).toString('base64');
  return cache[nome];
}
// foto que preenche a caixa; pos = enquadramento (object-position), zoom opcional
function foto(nome, pos = '50% 50%', zoom = 1) {
  return `<img class="f" src="${src(nome)}" style="object-position:${pos};${zoom !== 1 ? `transform:scale(${zoom});transform-origin:${pos}` : ''}">`;
}

// cartela estilo Pantone (sem a marca: leva o @ da Mari)
function cartela(hex, codigo, nome, estilo = '') {
  return `<div class="card" style="--c:${hex};${estilo}"><div class="sw"></div>
    <div class="lb"><b>MARIKLERING<sup>®</sup></b><span>${codigo}</span><i>${nome}</i></div></div>`;
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:'Inter',sans-serif;-webkit-font-smoothing:antialiased}
.box{position:absolute;overflow:hidden}
.f{width:100%;height:100%;object-fit:cover;display:block}
.txt{position:absolute;color:#fff;font-family:'Fraunces',serif;font-weight:400;letter-spacing:-.01em;
  text-shadow:0 2px 24px rgba(0,0,0,.35)}
.txt em{font-style:italic}
.dark{color:#14110e;text-shadow:none}
.k{display:block;font-family:'Inter',sans-serif;font-size:18px;font-weight:600;letter-spacing:.26em;text-transform:uppercase;margin-bottom:14px}
.scrim-b{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,transparent,rgba(10,8,6,.78))}
.scrim-t{position:absolute;left:0;right:0;top:0;background:linear-gradient(0deg,transparent,rgba(10,8,6,.6))}
.card{width:200px;background:#fff;box-shadow:0 16px 36px rgba(0,0,0,.35),0 2px 6px rgba(0,0,0,.15);padding-bottom:14px}
.card .sw{height:200px;background:var(--c)}
.card .lb{padding:12px 14px 0;display:flex;flex-direction:column;gap:1px;color:#111;text-shadow:none}
.card .lb b{font-family:'Inter';font-weight:800;font-size:17px;letter-spacing:-.01em}
.card .lb sup{font-size:8px}
.card .lb span{font-family:'Inter';font-weight:600;font-size:14px}
.mini .card{width:160px}.mini .card .sw{height:150px}
.card .lb i{font-family:'Fraunces';font-style:italic;font-size:15px;color:#555}
`;
const page = (inner) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300;1,9..144,400&family=Inter:wght@400;500;600;800&display=block" rel="stylesheet">
<style>${CSS}</style></head><body><div class="slide">${inner}</div></body></html>`;

const posts = [];

// 1 — capa: foto inteira, título no céu
posts.push(page(`
  <div class="box" style="inset:0">${foto('ela-templo-frente', '50% 100%')}</div>
  <div class="scrim-b" style="height:520px"></div>
  <div class="txt" style="left:60px;right:60px;bottom:70px;font-size:58px;line-height:1.06">
    Fui num templo na Tailândia e a roupa me ensinou mais sobre <em>elegância</em> do que muito curso de etiqueta
  </div>
`));

// 2 — faixas (ref. New York 49°): ele / clima / pés descalços
posts.push(page(`
  <div class="box" style="left:0;right:0;top:0;height:430px">${foto('ele-bracos', '50% 72%')}</div>
  <div class="box" style="left:0;right:0;top:430px;height:360px">${foto('clima-bangkok', '50% 21%')}</div>
  <div class="box" style="left:0;right:0;top:790px;bottom:0">${foto('ela-descalca-sorrindo', '0% 100%', 1.4)}</div>
  <div class="scrim-t" style="height:260px"></div>
  <div class="txt" style="left:56px;top:46px;font-size:30px;line-height:1.25;font-style:italic">E sim, vale pros homens também.</div>
  <div style="position:absolute;left:0;top:790px;width:560px;bottom:0;background:linear-gradient(90deg,rgba(10,8,6,.72),rgba(10,8,6,.35) 70%,transparent)"></div>
  <div class="txt" style="left:56px;top:836px;font-size:42px;line-height:1.24">
    <span class="k">Antes de entrar</span>
    Ombro coberto.<br>Joelho coberto.<br>Nada transparente.<br>Legging? <em>Depende<br>do templo.</em><br>Sapato fica na porta.
  </div>
`));

// 3 — grade 2x2 (ref. café): lição 1 respeito
posts.push(page(`
  <div class="box" style="left:0;top:0;width:540px;height:675px">${foto('ela-biblioteca-perto', '50% 40%')}</div>
  <div class="box" style="left:540px;top:0;width:540px;height:675px">${foto('casal-escada', '50% 75%', 1.25)}</div>
  <div class="box" style="left:0;top:675px;width:540px;height:675px">${foto('corredor', '50% 55%')}</div>
  <div class="box" style="left:540px;top:675px;width:540px;height:675px">${foto('selfie-1', '50% 75%')}</div>
  <div class="scrim-b" style="height:620px"></div>
  <div class="txt" style="left:56px;right:56px;bottom:64px">
    <span class="k">Lição 1</span>
    <div style="font-size:70px;line-height:1"><em>Respeito</em></div>
    <div style="font-size:31px;line-height:1.3;margin-top:18px">Você não entra no espaço do outro do seu jeito. Você entra do jeito que o lugar pede. E a sua roupa é a primeira a dizer <em>“Eu sei onde estou”.</em></div>
  </div>
`));

// 4 — cartelas de cor (ref. Pantone): lição 2
posts.push(page(`
  <div class="box" style="inset:0">${foto('ela-encostada-bolsa', '50% 30%')}</div>
  <div class="scrim-b" style="height:640px"></div>
  <div style="position:absolute;right:46px;top:56px;display:flex;flex-direction:column;gap:22px" class="mini">
    ${cartela('#A9DCD2', 'TH 12-5408', 'menta calma', 'transform:rotate(3deg)')}
    ${cartela('#F2EFE8', 'TH 11-0601', 'branco linho', 'transform:rotate(-2deg)')}
    ${cartela('#CFA13D', 'TH 14-0952', 'ouro templo', 'transform:rotate(3deg)')}
  </div>
  <div class="txt" style="left:56px;right:56px;bottom:64px">
    <span class="k">Lição 2</span>
    <div style="font-size:54px;line-height:1.04">Decência não é esconder o corpo. <em>É direcionar a atenção.</em></div>
    <div style="font-size:30px;line-height:1.3;margin-top:18px">Quando a roupa não grita, o ambiente fala. E lá dentro, todo mundo parecia em paz.</div>
  </div>
`));

// 5 — foto inteira (olhos fechados) — lição 3
posts.push(page(`
  <div class="box" style="inset:0">${foto('ela-olhos-fechados', '50% 70%')}</div>
  <div class="scrim-b" style="height:560px"></div>
  <div class="txt" style="left:56px;right:56px;bottom:64px">
    <span class="k">Lição 3</span>
    <div style="font-size:70px;line-height:1"><em>Reverência</em></div>
    <div style="font-size:31px;line-height:1.3;margin-top:18px">Tirar o sapato é deixar a rua do lado de fora. Reverência é reconhecer que existe algo maior que você ali, e deixar o corpo dizer isso <em>antes da boca.</em></div>
  </div>
`));

// 6 — grade: lição 4
posts.push(page(`
  <div class="box" style="left:0;top:0;width:540px;height:1350px">${foto('ela-biblioteca', '50% 70%')}</div>
  <div class="box" style="left:540px;top:0;width:540px;height:675px">${foto('guardiao', '70% 40%')}</div>
  <div class="box" style="left:540px;top:675px;width:540px;height:675px">${foto('chedi-escada', '50% 30%')}</div>
  <div class="scrim-b" style="height:700px"></div>
  <div class="txt" style="left:56px;right:56px;bottom:64px">
    <span class="k">Lição 4</span>
    <div style="font-size:52px;line-height:1.05">Sua roupa fala, <em>mesmo quando você fica em silêncio.</em></div>
    <div style="font-size:30px;line-height:1.36;margin-top:20px">Ela diz se você está <em>atenta</em> ou distraída.<br>Se você veio pra ser vista ou pra <em>estar presente.</em><br>Se você <em>honra o momento</em> ou só passou por ele.</div>
  </div>
`));

// 7 — fechamento + CTA
posts.push(page(`
  <div class="box" style="inset:0">${foto('selfie-2', '50% 40%')}</div>
  <div class="scrim-b" style="height:720px"></div>
  <div style="position:absolute;right:56px;top:64px">${cartela('#2F3F9C', 'TH 19-3950', 'presença', 'transform:rotate(4deg)')}</div>
  <div class="txt" style="left:56px;right:56px;bottom:64px">
    <div style="font-size:56px;line-height:1.05">Toda ocasião tem um código.</div>
    <div style="font-size:31px;line-height:1.3;margin-top:16px">Quem lê o ambiente antes de se vestir não passa vergonha: <em>ganha presença.</em></div>
    <div style="height:1px;background:rgba(255,255,255,.4);margin:30px 0 22px"></div>
    <div style="font-family:Inter;font-size:22px;line-height:1.45;text-shadow:0 1px 10px rgba(0,0,0,.4)">
      Salva pra lembrar antes da próxima viagem<br>e me segue pra aprender a usar o poder silencioso da sua imagem
    </div>
  </div>
`));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (const f of fs.readdirSync(OUT)) if (/^slide-\d+\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  for (let i = 0; i < posts.length; i++) {
    await pg.setContent(posts[i], { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const f = path.join(OUT, `slide-${String(i + 1).padStart(2, '0')}.png`);
    await pg.screenshot({ path: f });
    console.log('ok', f);
  }
  const files = fs.readdirSync(OUT).filter(f => /^slide-\d+\.png$/.test(f)).sort();
  const thumbs = files.map(f => `<img src="data:image/png;base64,${fs.readFileSync(path.join(OUT, f)).toString('base64')}">`).join('');
  await pg.setViewportSize({ width: 1800, height: 600 });
  await pg.setContent(`<body style="margin:0;background:#e9e4dc;display:flex;flex-wrap:wrap;gap:16px;padding:24px;width:1800px">
    <style>img{width:331px;height:414px;box-shadow:0 4px 14px rgba(0,0,0,.15)}</style>${thumbs}</body>`);
  await pg.screenshot({ path: path.join(OUT, 'previa.png'), fullPage: true });
  await browser.close();
})();
