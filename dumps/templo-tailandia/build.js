// Gera as 7 imagens do carrossel "templo na Tailândia" em PNG 1080x1350 (4:5).
// Uma foto por imagem, texto branco por cima no estilo das referências
// (sans condensada, entrelinha curta, sem caixa atrás). Uso: node build.js  →  ./out/
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const W = 1080, H = 1350;
const DIR = __dirname;
const OUT = path.join(DIR, 'out');
fs.mkdirSync(OUT, { recursive: true });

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
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.88)}
.t{position:absolute;left:90px;right:90px;color:#fff;text-align:center;
  font-family:'Inter Display','Inter',sans-serif;font-weight:600;letter-spacing:-.045em;line-height:1.06;
  text-shadow:0 0 22px rgba(0,0,0,.45),0 1px 4px rgba(0,0,0,.35)}
.t p+p{margin-top:.75em}
.t u{text-decoration-thickness:.06em;text-underline-offset:.12em}
.t em{font-style:italic}
.card{width:180px;background:#fff;box-shadow:0 14px 34px rgba(0,0,0,.3);padding-bottom:14px}
.card .sw{height:180px;background:var(--c)}
.card .lb{padding:12px 14px 0;display:flex;flex-direction:column;color:#111;font-family:'Helvetica Neue','Inter',Arial,sans-serif}
.card .lb b{font-weight:800;font-size:19px;letter-spacing:-.01em}
.card .lb sup{font-size:9px}
.card .lb span{font-weight:700;font-size:15px}
.card .lb i{font-style:normal;font-size:14px;color:#444}
`;
const page = (foto, pos, inner) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>${CSS}</style></head><body><div class="slide">
<img class="bg" src="${src(foto)}" style="object-position:${pos}">${inner}</div></body></html>`;

const posts = [
  page('ela-templo-frente', '50% 100%', `<div class="t" style="top:96px;font-size:62px">
    Fui num templo na Tailândia e a roupa me ensinou mais sobre <u><em>elegância</em></u> do que muito curso de etiqueta</div>`),

  page('ela-descalca-sorrindo', '50% 60%', `<div class="t" style="top:120px;font-size:50px">
    <p>Antes de entrar:</p>
    <p>Ombro coberto.<br>Joelho coberto.<br>Nada transparente.<br>Legging? Depende do templo.<br><u>Sapato fica na porta.</u></p>
    <p style="font-size:36px">E sim, vale pros homens também.</p></div>`),

  page('casal-escada', '50% 70%', `<div class="t" style="top:110px;font-size:42px">
    <p style="font-size:64px">Lição 1: respeito</p>
    <p>Você não entra no espaço do outro do seu jeito. Você entra do jeito que o lugar pede.</p>
    <p>E a sua roupa é a primeira a dizer <u>“Eu sei onde estou”.</u></p></div>`),

  page('ela-encostada-bolsa', '50% 30%', `
    <div style="position:absolute;left:40px;right:40px;bottom:56px;display:flex;justify-content:space-between">
      ${pantone('#F4F4F0', '11-0601 TCX', 'Bright White', 'transform:rotate(-3deg)')}
      ${pantone('#A8DED3', '13-5412 TCX', 'Beach Glass', 'transform:rotate(2deg) translateY(-10px)')}
      ${pantone('#9EC3DE', '14-4318 TCX', 'Sky Blue', 'transform:rotate(-2deg)')}
      ${pantone('#E8C9CC', '13-1904 TCX', 'Chalk Pink', 'transform:rotate(3deg) translateY(-8px)')}
    </div>
    <div class="t" style="top:90px;font-size:42px">
    <p style="font-size:58px">Lição 2: decência não é esconder o corpo. <u>É direcionar a atenção.</u></p>
    <p>Quando a roupa não grita, o ambiente fala. E lá dentro, todo mundo parecia em paz.</p></div>`),

  page('ela-olhos-fechados', '50% 70%', `<div class="t" style="top:100px;font-size:42px">
    <p style="font-size:64px">Lição 3: reverência</p>
    <p>Tirar o sapato é deixar a rua do lado de fora.</p>
    <p>Reverência é reconhecer que existe algo maior que você ali, e deixar o corpo dizer isso <u>antes da boca.</u></p></div>`),

  page('ela-biblioteca', '50% 75%', `<div class="t" style="top:90px;font-size:42px">
    <p style="font-size:58px">Lição 4: sua roupa fala, mesmo quando você fica em silêncio</p>
    <p>Ela diz se você está atenta ou distraída. Se você veio pra ser vista ou pra <u>estar presente.</u> Se você honra o momento ou só passou por ele.</p></div>`),

  page('selfie-2', '50% 40%', `<div class="t" style="bottom:90px;font-size:42px">
    <p style="font-size:58px">Toda ocasião tem um código.</p>
    <p>Quem lê o ambiente antes de se vestir não passa vergonha: <u>ganha presença.</u></p>
    <p style="font-size:32px">Salva pra lembrar antes da próxima viagem e me segue pra aprender a usar o poder silencioso da sua imagem</p></div>`),
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (const f of fs.readdirSync(OUT)) if (/^slide-\d+\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
  for (let i = 0; i < posts.length; i++) {
    await pg.setContent(posts[i], { waitUntil: 'load' });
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
