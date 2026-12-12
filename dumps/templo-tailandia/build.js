// Gera as 7 imagens do carrossel "templo na Tailândia" em PNG 1080x1350 (4:5).
// Uma foto por imagem, texto por cima. Uso: node build.js  →  ./out/
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1350;
const DIR = __dirname;
const OUT = path.join(DIR, 'out');
fs.mkdirSync(OUT, { recursive: true });

// Fonte do texto: troque aqui quando tiver a fonte da referência.
const FONTE = "'Inter', 'Helvetica Neue', Arial, sans-serif";

const src = (nome) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'fotos', nome + '.jpg')).toString('base64');

// cartela Pantone com as cores do look
function pantone(hex, codigo, nome, estilo = '') {
  return `<div class="card" style="--c:${hex};${estilo}"><div class="sw"></div>
    <div class="lb"><b>PANTONE<sup>®</sup></b><span>${codigo}</span><i>${nome}</i></div></div>`;
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.scrim{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,transparent,rgba(0,0,0,.62))}
.txt{position:absolute;left:64px;right:64px;bottom:72px;color:#fff;font-family:${FONTE};font-weight:500;
  font-size:38px;line-height:1.3;letter-spacing:-.01em;text-shadow:0 1px 14px rgba(0,0,0,.35)}
.txt p+p{margin-top:22px}
.card{width:190px;background:#fff;box-shadow:0 14px 34px rgba(0,0,0,.3);padding-bottom:14px}
.card .sw{height:190px;background:var(--c)}
.card .lb{padding:12px 14px 0;display:flex;flex-direction:column;color:#111;font-family:'Helvetica Neue',Inter,Arial,sans-serif}
.card .lb b{font-weight:800;font-size:19px;letter-spacing:-.01em}
.card .lb sup{font-size:9px}
.card .lb span{font-weight:700;font-size:15px}
.card .lb i{font-style:normal;font-size:14px;color:#444}
`;
const page = (foto, pos, inner, scrim = 620) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&display=block" rel="stylesheet">
<style>${CSS}</style></head><body><div class="slide">
<img class="bg" src="${src(foto)}" style="object-position:${pos}">
<div class="scrim" style="height:${scrim}px"></div>${inner}</div></body></html>`;

const posts = [
  page('ela-templo-frente', '50% 100%', `<div class="txt" style="font-size:46px;line-height:1.18">
    <p>Fui num templo na Tailândia e a roupa me ensinou mais sobre elegância do que muito curso de etiqueta</p></div>`),

  page('ela-descalca-sorrindo', '50% 60%', `<div class="txt">
    <p>Antes de entrar:<br>Ombro coberto.<br>Joelho coberto.<br>Nada transparente.<br>Legging? Depende do templo.<br>Sapato fica na porta.</p>
    <p>E sim, vale pros homens também.</p></div>`, 780),

  page('casal-escada', '50% 70%', `<div class="txt">
    <p>Lição 1: respeito</p>
    <p>Você não entra no espaço do outro do seu jeito. Você entra do jeito que o lugar pede. E a sua roupa é a primeira a dizer “Eu sei onde estou”.</p></div>`),

  page('ela-encostada-bolsa', '50% 30%', `
    <div style="position:absolute;right:48px;top:52px;display:flex;flex-direction:column;gap:18px">
      ${pantone('#A8DED3', '13-5412 TCX', 'Beach Glass', 'transform:rotate(2deg)')}
      ${pantone('#9EC3DE', '14-4318 TCX', 'Sky Blue', 'transform:rotate(-2deg)')}
      ${pantone('#E8C9CC', '13-1904 TCX', 'Chalk Pink', 'transform:rotate(2deg)')}
    </div>
    <div style="position:absolute;left:48px;top:52px">${pantone('#F4F4F0', '11-0601 TCX', 'Bright White', 'transform:rotate(-3deg)')}</div>
    <div class="txt">
    <p>Lição 2: decência não é esconder o corpo.<br>É direcionar a atenção.</p>
    <p>Quando a roupa não grita, o ambiente fala. E lá dentro, todo mundo parecia em paz.</p></div>`),

  page('ela-olhos-fechados', '50% 70%', `<div class="txt">
    <p>Lição 3: reverência</p>
    <p>Tirar o sapato é deixar a rua do lado de fora. Reverência é reconhecer que existe algo maior que você ali, e deixar o corpo dizer isso antes da boca.</p></div>`),

  page('ela-biblioteca', '50% 75%', `<div class="txt">
    <p>Lição 4: sua roupa fala, mesmo quando você fica em silêncio</p>
    <p>Ela diz se você está atenta ou distraída. Se você veio pra ser vista ou pra estar presente. Se você honra o momento ou só passou por ele.</p></div>`, 720),

  page('selfie-2', '50% 40%', `<div class="txt">
    <p>Toda ocasião tem um código. Quem lê o ambiente antes de se vestir não passa vergonha: ganha presença.</p>
    <p>Salva pra lembrar antes da próxima viagem e me segue pra aprender a usar o poder silencioso da sua imagem</p></div>`, 720),
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (const f of fs.readdirSync(OUT)) if (/^slide-\d+\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  for (let i = 0; i < posts.length; i++) {
    await pg.setContent(posts[i], { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(OUT, `slide-${String(i + 1).padStart(2, '0')}.png`) });
  }
  const files = fs.readdirSync(OUT).filter(f => /^slide-\d+\.png$/.test(f)).sort();
  const thumbs = files.map(f => `<img src="data:image/png;base64,${fs.readFileSync(path.join(OUT, f)).toString('base64')}">`).join('');
  await pg.setViewportSize({ width: 1800, height: 600 });
  await pg.setContent(`<body style="margin:0;background:#e9e4dc;display:flex;flex-wrap:wrap;gap:16px;padding:24px;width:1800px">
    <style>img{width:331px;height:414px}</style>${thumbs}</body>`);
  await pg.screenshot({ path: path.join(OUT, 'previa.png'), fullPage: true });
  await browser.close();
  console.log('ok');
})();
