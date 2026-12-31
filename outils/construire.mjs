/* Fabrique contenu.bin et index.html à partir du dossier de l'appli.
   Usage : CLE=... node outils/construire.mjs /chemin/vers/appli AAAA-MM-JJ
   La clé (22 lettres et chiffres) ne doit jamais entrer dans ce dépôt. */
import { readFileSync as lire, writeFileSync as ecrire, cpSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { createHash, createCipheriv, randomBytes } from 'node:crypto';
import vm from 'node:vm';

const [appli, maj] = process.argv.slice(2), cle = process.env.CLE || '';
if (!/^[A-Za-z0-9]{22}$/.test(cle)) throw new Error('CLE absente ou mal formée');
if (!/^\d{4}-\d\d-\d\d$/.test(maj || '')) throw new Error('Date manquante');
const ici = new URL('..', import.meta.url).pathname, w = {};
for (const f of ['voyages', 'cartes', 'credits', 'anglais']) vm.runInNewContext(lire(`${appli}/${f}.js`, 'utf8'), { window: w });

/* seuls ces champs sortent */
const CHAMPS = ['id', 'nom', 'lieux', 'debut', 'fin', 'periode', 'statut', 'tampon', 'c', 't', 'n', 'photo', 'pos', 'intro', 'faits', 'budget', 'jours', 'voir', 'pratique', 'extra'];
const choix = (o, l) => Object.fromEntries(l.filter(k => o[k] !== undefined).map(k => [k, o[k]]));
const voyages = w.VOYAGES.filter(v => v.statut !== 'fait').map(v => {
  const r = choix(v, CHAMPS);
  if (r.budget) r.budget = choix(r.budget, ['montants', 'note']);
  if (r.jours) r.jours = r.jours.filter(j => !v.fin || !j.d || j.d <= v.fin).map(j => choix(j, ['d', 'lieu', 'r', 't', 'x', 'l']));
  if (r.voir) r.voir = r.voir.map(l => choix(l, ['id', 't', 'ph', 'pos', 'x', 'q']));
  return r;
});
const seg = vm.runInNewContext('(' + /const SEG = (\{.*?\});/.exec(lire(`${appli}/app.js`, 'utf8'))[1] + ')');
const photos = new Set(voyages.flatMap(v => [v.photo, ...(v.extra || []), ...(v.voir || []).map(x => x.ph)]).filter(Boolean));
const credits = Object.fromEntries([...photos].map(p => { if (!w.CREDITS[p]) throw new Error('Photo sans crédit : ' + p); return [p, w.CREDITS[p].slice(0, 4)]; }));

/* de l'anglais, on ne garde que les textes réellement affichés */
const norm = s => String(s).replace(/’/g, "'").replace(/\s+/g, ' ').trim(), site = norm(lire(ici + 'site.js', 'utf8')), vus = new Set();
(function voir(x) { if (typeof x === 'string') vus.add(norm(x)); else if (x && typeof x === 'object') Object.values(x).forEach(voir); })([voyages, credits, w.CARTES]);
const en = Object.entries(w.EN).filter(([f]) => vus.has(norm(f)) || ['>', "'", '"'].some(a => ['<', "'", '"'].some(b => site.includes(a + norm(f) + b))));

const clair = Buffer.from(JSON.stringify({ voyages, cartes: w.CARTES, credits, seg, en, maj }));
const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', createHash('sha256').update(cle).digest(), iv);
const bin = Buffer.concat([iv, c.update(clair), c.final(), c.getAuthTag()]);
ecrire(ici + 'contenu.bin', bin);
if (process.env.APERCU) ecrire(process.env.APERCU, clair);

rmSync(ici + 'photos', { recursive: true, force: true }); mkdirSync(ici + 'photos');
for (const p of photos) for (const s of ['', '-s']) if (existsSync(`${appli}/photos/${p}${s}.webp`)) cpSync(`${appli}/photos/${p}${s}.webp`, `${ici}photos/${p}${s}.webp`); else throw new Error('Photo manquante : ' + p + s);
ecrire(ici + 'CREDITS.md', `# Crédits photos\n\nPhotos publiées sur Wikimedia Commons, recadrées et compressées. Chacune garde sa licence d'origine.\n\n| Fichier | Photo | Auteur | Licence |\n|---|---|---|---|\n${Object.entries(credits).map(([p, [l, a, li, f]]) => `| ${p}.webp | [${l}](https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_')).replace(/[()]/g, c => '%' + c.charCodeAt(0).toString(16))}) | ${a} | ${li} |`).join('\n')}\n\nFonds de carte : Natural Earth, domaine public.\nPolices : Sofia Sans et Sofia Sans Extra Condensed, licence SIL Open Font 1.1.\n`);

const v = f => f + '?v=' + createHash('sha256').update(f === 'contenu.bin' ? bin : lire(ici + f)).digest('hex').slice(0, 10);
const mode = `try{var m=localStorage.getItem('apparence');if(m)document.documentElement.dataset.mode=m}catch(e){}`;
const csp = `default-src 'none'; script-src 'self' 'sha256-${createHash('sha256').update(mode).digest('base64')}'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'`;
ecrire(ici + 'index.html', `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Carnet de voyages</title>
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<meta name="description" content="Des photos, des programmes et des idées de départ.">
<meta property="og:type" content="website">
<meta property="og:title" content="Carnet de voyages">
<meta property="og:description" content="Des photos, des programmes et des idées de départ.">
<meta property="og:image" content="https://medouune.github.io/voyages/partage.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme:dark)">
<meta name="apple-mobile-web-app-title" content="Voyages">
<link rel="apple-touch-icon" href="icone.png">
<link rel="icon" href="icone.png">
<link rel="preload" href="fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('style.css')}">
<script>${mode}</script>
</head>
<body class="ferme" data-contenu="${v('contenu.bin')}">
<main id="page" tabindex="-1"></main>
<nav id="onglets" aria-label="Sections"></nav>
<dialog id="feuille" aria-labelledby="feuille-titre"></dialog>
<dialog id="visionneuse" aria-label="Photo"></dialog>
<div id="mot" role="status" aria-live="polite"></div>
<noscript><p style="padding:24px">Ce carnet a besoin de JavaScript pour s'ouvrir. This notebook needs JavaScript to open.</p></noscript>
<script src="${v('site.js')}"></script>
</body>
</html>
`);
console.log(`${voyages.length} voyages, ${photos.size} photos, ${en.length} traductions, contenu ${(bin.length / 1024).toFixed(0)} Ko`);
