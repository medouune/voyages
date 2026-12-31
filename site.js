'use strict';
(() => {
/* ---------- outils ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NB = '\u00a0';
const typo = v => String(v ?? '').replace(/'/g, '’').replace(/ ([:;!?€%»])/g, NB + '$1').replace(/(\d) h (?=\d\d\b)/g, '$1' + NB + 'h' + NB).replace(/« /g, '«' + NB).replace(/(\d) (?=h\b|km\b|kg\b|cm\b|°C|m\b|\d{3}\b)/g, '$1' + NB);
const T = v => esc(typo(v));
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- langue : le français est la source, le dictionnaire donne l'anglais ---------- */
let langue = 'fr', DICO = new Map();
const L = (f, e) => langue === 'en' ? e : f;
const norm = s => String(s ?? '').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
const tr = s => langue === 'en' ? DICO.get(norm(s)) ?? s : s;
function traduire(r) {
  if (langue !== 'en') return;
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (n.parentNode.nodeName === 'TEXTAREA') continue; const e = DICO.get(norm(n.data)); if (e !== undefined) n.data = n.data.replace(/^(\s*)[^]*?(\s*)$/, (m, a, b) => a + typo(e) + b); }
  for (const x of r.querySelectorAll('[aria-label],[placeholder],[alt]')) for (const k of ['aria-label', 'placeholder', 'alt']) { const e = x.hasAttribute(k) && DICO.get(norm(x.getAttribute(k))); if (e) x.setAttribute(k, typo(e)); }
}
let MOIS, JOURS;
function parler(l) {
  langue = l === 'en' ? 'en' : 'fr'; document.documentElement.lang = langue;
  MOIS = L(['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
  JOURS = L(['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
}
const retenir = l => { parler(l); try { localStorage.setItem('langue', langue); } catch {} };
const memoire = k => { try { return localStorage.getItem(k); } catch { return null; } };
parler(memoire('langue') || (/^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'));
const jd = s => { const [a, m, j] = s.slice(0, 10).split('-').map(Number); return new Date(a, m - 1, j); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const auj = () => iso(new Date());
const plus = (s, n) => { const d = jd(s); d.setDate(d.getDate() + n); return iso(d); };
const ecart = (a, b) => Math.round((jd(b) - jd(a)) / 864e5);
const n1 = j => j === 1 ? L('1er', 1) : j;
const okDate = s => /^\d{4}-\d\d-\d\d/.test(s || '');
const date = (s, an) => { const d = jd(s); return n1(d.getDate()) + ' ' + MOIS[d.getMonth()] + (an ? ' ' + d.getFullYear() : ''); };
const dateJ = s => JOURS[jd(s).getDay()] + ' ' + date(s);
const periode = v => {
  if (!okDate(v.debut)) return tr(v.periode) || (v.statut === 'fait' ? '' : L('Dates à fixer', 'Dates to be set'));
  if (!okDate(v.fin)) return date(v.debut, 1);
  const a = jd(v.debut), b = jd(v.fin);
  if (a.getFullYear() !== b.getFullYear()) return date(v.debut, 1) + L(' au ', ' to ') + date(v.fin, 1);
  return (a.getMonth() === b.getMonth() ? n1(a.getDate()) : date(v.debut)) + L(' au ', ' to ') + date(v.fin, 1);
};
const duAu = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? n1(jd(a).getDate()) : date(a)) + L(' au ', ' to ') + date(b);
const nombre = (n, d = 0) => Number(n).toLocaleString(L('fr-FR', 'en-GB'), { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\u202f/g, NB);
const euros = n => L(nombre(n) + NB + '€', '€' + nombre(n));

const IC = {
  photos: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M6 4h12M3 17l5-4.5 4 3.5 3-2.500 6 4.500"/><circle cx="15.500" cy="11.500" r="1.300"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="1.500"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  retour: '<path d="M15 5l-7 7 7 7"/>', menu: '<path d="M5 12h.010M12 12h.010M19 12h.010" stroke-width="3"/>',
  croix: '<path d="M6 6l12 12M18 6 6 18"/>',
  partage: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', image: '<rect x="3" y="4" width="18" height="16" rx="1.500"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="m3 17 5.500-4.500 4 3 3.500-3 5 4"/>',
  bas: '<path d="M5 9l7 7 7-7"/>', gauche: '<path d="M15 5l-7 7 7 7"/>', droite: '<path d="M9 5l7 7-7 7"/>'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
/* ---------- état ---------- */
let D = { voyages: [], cartes: {}, credits: {}, seg: {}, maj: '' }, CLE = '';
const S = { an: 0, scroll: {}, jours: new Set() };
const STATUTS = { reserve: 'Réservé', partiel: 'Réservé en partie', pressenti: 'Pressenti', idee: 'Idée pour plus tard', fait: 'Déjà fait' };
function voyages() {
  const t = auj();
  return D.voyages.map(v => ({ ...v, jours: v.jours || [], voir: v.voir || [], pratique: v.pratique || [], faits: v.faits || [], statut: ['reserve', 'partiel'].includes(v.statut) && okDate(v.fin) && v.fin < t ? 'fait' : v.statut }))
    .sort((a, b) => (a.debut || '9').localeCompare(b.debut || '9'));
}
const voyage = id => voyages().find(v => v.id === id);
const src = (p, petit) => p && D.credits[p] ? `photos/${p}${petit ? '-s' : ''}.webp` : '';
const lien = r => '#' + CLE + (r ? '/' + r : '');
const adresse = r => location.origin + location.pathname + lien(r) + '/' + langue;
const hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
const couleurs = v => `--c:${hex(v.c, '#3a4247')};--t:${hex(v.t, '#3a4247')};--n:${hex(v.n, '#d5dde2')}`;
const img = (p, o = {}) => src(p) ? `<img src="${esc(src(p, o.petit))}" alt="${T(o.alt || '')}"${o.pos ? ` style="object-position:${esc(String(o.pos).replace(/[^\d% .]/g, ''))}"` : ''}${o.vite ? '' : ' loading="lazy"'} decoding="async">` : '';
let nt = 0;
const taches = (() => { let g = 7, r = () => (g = (g * 16807) % 2147483647) / 2147483647, o = ''; for (let i = 0; i < 85; i++) { const a = r(); o += `<ellipse cx="${(r() * 120).toFixed(1)}" cy="${(r() * 120).toFixed(1)}" rx="${(a * a * 2.1 + .3).toFixed(1)}" ry="${(r() * 1.1 + .3).toFixed(1)}"/>`; } return o; })();
function tampon(v, cls = '') {
  const i = ++nt, nom = T(tr(v.nom)).toLocaleUpperCase('fr'), an = okDate(v.debut) ? v.debut.slice(0, 4) : '', partiel = v.statut === 'partiel';
  const mot = partiel ? L('EN PARTIE', 'PARTLY') : v.statut === 'fait' ? L('FAIT', 'DONE') : L('RÉSERVÉ', 'BOOKED'), tm = partiel ? 24 : 30;
  const long = nom.length, dt = okDate(v.debut) ? `${jd(v.debut).getDate()} ${MOIS[jd(v.debut).getMonth()].slice(0, L(4, 3)).replace('juil', 'juil.')}`.toLocaleUpperCase('fr') : '';
  let f;
  if (v.tampon === 'rect') {
    const p = Math.min(21, 98 / (long * .4));
    f = `<rect x="3" y="20" width="114" height="80" rx="7" stroke-width="3.400"${partiel ? ' stroke-dasharray="9 6"' : ''}/><rect x="9" y="26" width="102" height="68" rx="3" stroke-width="1.200"/><text x="60" y="46" text-anchor="middle" font-size="${p.toFixed(1)}">${nom}</text><text x="60" y="71" text-anchor="middle" font-size="${tm}">${mot}</text><path d="M17 77h86" stroke-width="1.200"/><text x="60" y="90" text-anchor="middle" font-size="13">${dt} ${an}</text>`;
  } else if (v.tampon === 'ovale') {
    f = `<ellipse cx="60" cy="60" rx="57" ry="43" stroke-width="3.400"${partiel ? ' stroke-dasharray="9 6"' : ''}/><ellipse cx="60" cy="60" rx="51" ry="37" stroke-width="1.200"/><text x="60" y="46" text-anchor="middle" font-size="${Math.min(19, 74 / (long * .4)).toFixed(1)}">${nom}</text><text x="60" y="70" text-anchor="middle" font-size="${tm}">${mot}</text><text x="60" y="87" text-anchor="middle" font-size="14">${dt} ${an}</text>`;
  } else {
    f = `<circle cx="60" cy="60" r="57" stroke-width="3.400"${partiel ? ' stroke-dasharray="9 6"' : ''}/><circle cx="60" cy="60" r="40.500" stroke-width="1.200"/><path id="h${i}" d="M15.500 60a44.500 44.500 0 0 1 89 0" stroke="none"/><path id="b${i}" d="M7 60a53 53 0 0 0 106 0" stroke="none"/><text font-size="${Math.min(15, 128 / (long * .42)).toFixed(1)}" text-anchor="middle"><textPath href="#h${i}" startOffset="50%">${nom}</textPath></text><text font-size="13.500" text-anchor="middle"><textPath href="#b${i}" startOffset="50%">${an}</textPath></text><path d="M29 48h62M29 74h62" stroke-width="1.200"/><text x="60" y="${partiel ? 67 : 69}" text-anchor="middle" font-size="${partiel ? 21 : 25}">${mot}</text>`;
  }
  const fond = v.tampon === 'rect' ? '<rect x="3" y="20" width="114" height="80" rx="7"/>' : v.tampon === 'ovale' ? '<ellipse cx="60" cy="60" rx="57" ry="43"/>' : '<circle cx="60" cy="60" r="57"/>';
  return `<svg class="tampon ${cls}" viewBox="0 0 120 120" role="img" aria-label="${STATUTS[v.statut]}"><defs><mask id="m${i}"><rect width="120" height="120" fill="#fff"/><g fill="#000">${taches}</g></mask></defs><g fill="#000" opacity=".34">${fond}</g><g mask="url(#m${i})" fill="none" stroke="currentColor">${f}</g></svg>`;
}
function carte(v) {
  const c = D.cartes[v.id]; if (!c) return '';
  const seg = (D.seg[v.id] || []).map(([a, b, air, k]) => { const p = c.s[a], q = c.s[b]; if (!air && !k) return `<path class="voie" d="M${p.x} ${p.y}L${q.x} ${q.y}"/>`; const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y; const u = k ? -k : .16; return `<path class="voie${air ? ' air' : ''}" d="M${p.x} ${p.y}Q${(mx - dy * u).toFixed(1)} ${(my + dx * u).toFixed(1)} ${q.x} ${q.y}"/>`; }).join('');
  const pos = { r: [11, 5, 'start'], l: [-11, 5, 'end'], t: [0, -13, 'middle'], b: [0, 24, 'middle'], l2: [3, 24, 'end'] };
  const pts = c.s.map(s => { const [dx, dy, an] = pos[s.p]; return `<circle cx="${s.x}" cy="${s.y}" r="5.500"/><text x="${s.x + dx}" y="${s.y + dy}" text-anchor="${an}">${T(s.n)}</text>`; }).join('');
  return `<svg class="carte" viewBox="0 0 ${c.w} ${c.h}" role="img" aria-label="${T(L('Carte du trajet : ', 'Route map: ') + c.s.map(s => tr(s.n)).join(', '))}"><path class="terre" d="${c.land}"/><path class="front" d="${c.bord}"/>${seg}${pts}</svg>`;
}

const compteur = v => { if (!okDate(v.debut)) return ''; const n = ecart(auj(), v.debut); if (n > 1) return L(`dans ${n} jours`, `in ${n} days`); if (n === 1) return L('demain', 'tomorrow'); if (n === 0) return L("c'est aujourd'hui", 'today'); return okDate(v.fin) && v.fin >= auj() ? L('en cours', 'under way') : ''; };const bande = (v, grande, petit) => `<a class="bande${grande ? ' grande' : ''}" href="${esc(lien(v.id))}" data-v="${esc(v.id)}" style="${couleurs(v)}">${img(v.photo, { pos: v.pos, vite: grande, petit })}${['reserve', 'partiel'].includes(v.statut) ? tampon(v) : ''}<div class="txt"><h3>${T(v.nom)}</h3><div class="cote"><p>${T(periode(v))}</p>${grande ? `<p class="dans">${T(compteur(v))}</p>` : ''}</div></div></a>`;
const boutonLangue = () => `<button class="rond langue" data-a="langue" data-l="${L('en', 'fr')}" lang="${langue}" aria-label="${L('FR, passer en anglais', 'EN, switch to French')}">${L('FR', 'EN')}</button>`;
const boutonPartage = r => `<button class="rond" data-a="partager" data-r="${esc(r)}" aria-label="${L('Partager', 'Share')}">${ic('partage')}</button>`;

/* ---------- pages ---------- */
function accueil() {
  const V = voyages(), par = (...s) => V.filter(v => s.includes(v.statut)), res = par('reserve', 'partiel'), pre = par('pressenti'), ide = par('idee');
  let h = `<header class="tete"><h1>Mes voyages</h1>${boutonPartage('')}${boutonLangue()}<button class="rond" data-a="menu" aria-label="Menu">${ic('menu')}</button></header>`;
  if (res.length) h += `<div class="bandes a-deux">${res.map((v, i) => bande(v, !i)).join('')}</div>`;
  if (pre.length) h += `<div class="titre-liste"><h2>Pressentis</h2></div><div class="bandes">${pre.map(v => bande(v)).join('')}</div>`;
  if (ide.length) h += `<div class="titre-liste"><h2>Pour plus tard</h2></div><div class="idees" tabindex="0" aria-label="Idées de voyages">${ide.map(v => bande(v, 0, 1)).join('')}</div>`;
  return h + `<div class="pied"><p>${T(L('Mis à jour le ', 'Updated on ') + date(D.maj, 1))}</p><button data-a="credits">Crédits photos</button></div>`;
}

const lienCarte = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const legende = p => D.credits[p]?.[0] || '';
const agrandir = p => T(L('Agrandir la photo : ', 'Enlarge photo: ') + tr(legende(p)));
const vuePhoto = (p, pos) => src(p) ? `<button class="photo" data-a="voir-photo" data-p="${esc(p)}" aria-label="${agrandir(p)}">${img(p, { alt: legende(p), pos })}</button>` : '';

function message(v) {
  const q = okDate(v.debut) && okDate(v.fin) ? periode(v) : '';
  return typo(L(`Salut ! Ton voyage « ${v.nom} »${q ? `, du ${q},` : ''} me tente. On en parle ?`, `Hi! I'm interested in your ${tr(v.nom)} trip${q ? `, ${q}` : ''}. Can we talk about it?`));
}

/* un jour qui a des lieux se déplie ; il reste ouvert quand la page se redessine */
const lieuxDuJour = (v, j) => (j.l || []).map(x => v.voir.find(l => l.id && l.id === x)).filter(Boolean);
const horsJours = v => { const s = new Set(v.jours.flatMap(j => j.l || [])); return v.voir.filter(l => !l.id || !s.has(l.id)); };
const ficheLieu = (l, h) => `<div class="lieu${src(l.ph) ? '' : ' sans'}">${vuePhoto(l.ph, l.pos)}<div class="corps"><${h}>${T(l.t)}</${h}><p>${T(l.x)}</p>${l.q ? `<a href="${esc(lienCarte(l.q))}" target="_blank" rel="noopener">Voir sur la carte</a>` : ''}</div></div>`;
function vueJour(v, j, i) {
  const d = okDate(j.d) ? jd(j.d) : null, lx = lieuxDuJour(v, j), une = lx.find(l => src(l.ph)), k = v.id + '/' + (j.d || i);
  const tete = `<div class="num">${d ? d.getDate() : i + 1}<small>${d ? JOURS[d.getDay()] : 'jour'}</small></div>`, dire = `<p class="ou">${T([tr(j.lieu), j.lieu && j.r ? tr(j.r).charAt(0).toLowerCase() + tr(j.r).slice(1) : tr(j.r)].filter(Boolean).join(', '))}</p><h3>${T(j.t)}</h3>${j.x ? `<p class="x">${T(j.x)}</p>` : ''}`;
  if (!lx.length) return `<div class="jour">${tete}<div>${dire}</div></div>`;
  return `<details class="jour" data-j="${esc(k)}"${S.jours.has(k) ? ' open' : ''}><summary>${tete}<div><span class="vig">${une ? img(une.ph, { petit: 1, pos: une.pos }) : ''}<span class="fleche">${lx.length > 1 ? lx.length : ''}${ic('bas')}</span></span>${dire}</div></summary><div class="volet${lx.length > 1 ? ' suite' : ''}">${lx.map(l => ficheLieu(l, 'h4')).join('')}</div></details>`;
}

function pageVoyage(v) {
  const c = carte(v), provis = ['pressenti', 'idee'].includes(v.statut);
  let h = `<article style="${couleurs(v)}"><header class="une">${img(v.photo, { pos: v.pos, vite: 1, alt: legende(v.photo) })}<div class="haut"><a class="rond" href="${esc(lien())}" aria-label="Tous les voyages">${ic('retour')}</a><div class="droite">${boutonPartage(v.id)}${boutonLangue()}</div></div>${['reserve', 'fait', 'partiel'].includes(v.statut) ? tampon(v) : ''}<div class="txt"><h1>${T(v.nom)}</h1><p>${T(periode(v))}${v.lieux ? `<br>${T(v.lieux)}` : ''}</p></div></header>`;
  h += `<div class="pleine"><div class="${c ? 'haut-voyage' : ''}"><div>${v.intro ? `<p class="intro">${T(v.intro)}</p>` : ''}${v.faits.length ? `<dl>${v.faits.map(([a, b]) => `<div><dt>${T(a)}</dt><dd>${T(b)}</dd></div>`).join('')}</dl>` : ''}</div>${c}</div></div>`;
  if (v.jours.length) h += `<section class="bloc"><h2>${provis ? 'Programme provisoire' : v.statut === 'partiel' ? 'Programme prévu' : 'Le programme'}</h2>${v.jours.map((j, i) => vueJour(v, j, i)).join('')}</section>`;
  const reste = horsJours(v);
  if (reste.length) h += `<section class="bloc large"><h2>${v.jours.length ? 'Si on a le temps' : 'À voir, à faire'}</h2><div class="lieux">${reste.map(l => ficheLieu(l, 'h3')).join('')}</div></section>`;
  const extra = (v.extra || []).filter(p => src(p));
  if (extra.length) h += `<section class="bloc large"><h2>Autres photos</h2><div class="galerie" tabindex="0" aria-label="Photos">${extra.map(p => `<button data-a="voir-photo" data-p="${esc(p)}" aria-label="${agrandir(p)}">${img(p, { alt: legende(p), petit: 1 })}</button>`).join('')}</div></section>`;
  const b = (v.budget?.montants || []).map(Number).filter(n => n > 0);
  if (b.length) {
    const m = Math.max(...b);
    h += `<section class="bloc"><h2>Le budget par personne</h2>${b.length === 3 ? `<div class="montants">${['Serré', 'Équilibré', 'Confort'].map((l, i) => `<div><span>${l}</span><i style="width:${Math.max(34, b[i] / m * 100)}%">${euros(b[i])}</i></div>`).join('')}</div>` : `<p class="seul">${b.length === 2 ? `${L(nombre(b[0]), euros(b[0]))} ${L('à', 'to')} ${euros(b[1])}` : euros(b[0])}</p>`}<p class="sous" style="margin-top:12px">${T(v.budget.note || 'Estimation tout compris, vols inclus.')}</p></section>`;
  }
  if (v.pratique.length) h += `<section class="bloc"><h2>Bon à savoir</h2><dl class="infos">${v.pratique.map(([a, x]) => `<div><dt>${T(a)}</dt><dd>${T(x)}</dd></div>`).join('')}</dl></section>`;
  if (v.statut !== 'fait') h += `<section class="venir"><h2>Envie de venir ?</h2><p>${T(v.statut === 'reserve' ? L('Les dates sont fixées. Dis-moi si tu veux en être.', 'The dates are set. Tell me if you want to join.') : v.statut === 'partiel' ? L('Une partie est déjà réservée. Dis-moi si tu veux en être.', 'Part of it is already booked. Tell me if you want to join.') : L("Rien n'est figé, c'est le moment de donner ton avis.", 'Nothing is fixed, so now is the time to have your say.'))}</p><a class="btn clair" href="https://wa.me/?text=${esc(encodeURIComponent(message(v)))}" target="_blank" rel="noopener">${L('Ça me tente', "I'm interested")}</a><p class="aide">${T(L("WhatsApp s'ouvre avec un message prêt. Choisis notre conversation pour l'envoyer.", 'WhatsApp opens with a message ready. Pick our chat to send it.'))}</p></section>`;
  return h + '</article>';
}

const feries = an => {
  const a = an % 19, b = an / 100 | 0, c = an % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, x = h + l - 7 * m + 114;
  const P = `${an}-${String(x / 31 | 0).padStart(2, '0')}-${String(x % 31 + 1).padStart(2, '0')}`;
  return new Set([...['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].map(d => an + '-' + d), plus(P, 1), plus(P, 39), plus(P, 50)]);
};function pageCalendrier() {
  const V = voyages().filter(v => okDate(v.debut) && okDate(v.fin)), t = auj();
  if (!S.an) S.an = +(V.find(v => v.fin >= t)?.debut || t).slice(0, 4);
  const an = S.an, F = feries(an);
  const mois = MOIS.map((m, i) => {
    const n = new Date(an, i + 1, 0).getDate(), dec = (new Date(an, i, 1).getDay() + 6) % 7; let h = '<span></span>'.repeat(dec);
    for (let j = 1; j <= n; j++) {
      const d = `${an}-${String(i + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}`, v = V.find(v => v.debut <= d && d <= v.fin), sem = (dec + j - 1) % 7;
      const c = [F.has(d) ? 'ferie' : '', d === t ? 'auj' : ''];
      if (v) { if (v.statut === 'pressenti' || v.statut === 'idee') c.push('peut'); if (d === v.debut || !sem || j === 1) c.push('deb'); if (d === v.fin || sem === 6 || j === n) c.push('fin'); h += `<button class="${c.join(' ')}" style="${couleurs(v)}" data-a="aller" data-r="${esc(v.id)}" aria-label="${j} ${m}, ${T(tr(v.nom))}">${j}</button>`; }
      else h += `<span class="${c.join(' ')}">${j}</span>`;
    }
    return `<div><h3>${m.replace(/^./, c => c.toUpperCase())}</h3><div class="grille">${h}</div></div>`;
  }).join('');
  const A = V.filter(v => v.debut.startsWith(an) && v.statut !== 'idee');
  return `<header class="tete"><h1>Calendrier</h1><div class="annee"><button class="rond" data-a="an" data-n="-1" aria-label="Année précédente">${ic('gauche')}</button><b>${an}</b><button class="rond" data-a="an" data-n="1" aria-label="Année suivante">${ic('droite')}</button></div></header><div class="calendrier">${mois}</div><p class="legende"><span><i></i>Réservé</span><span><i class="peut"></i>Pressenti</span><span><b class="ferie">8</b> <span>Jour férié</span></span></p>
  <section class="bloc"><h2>${an >= +t.slice(0, 4) ? 'L’année en bref' : 'Cette année-là'}</h2>${A.length ? A.map(v => `<button class="info-date" style="${couleurs(v)}" data-a="aller" data-r="${esc(v.id)}"><b class="v">${T(v.nom)}</b><span>${T(periode(v).replace(' ' + an, ''))}</span></button>`).join('') : '<p class="vide-msg">Aucun voyage daté cette année.</p>'}</section>`;
}

/* ---------- lien et navigation ----------
   Le lien porte la clé : #CLE, #CLE/islande, #CLE/calendrier, avec /en ou /fr à la fin pour choisir la langue. */
const page = $('#page');
function lire(h = location.hash) {
  let p; try { p = decodeURIComponent(h.replace(/^[^#]*#?/, '')).split('/').filter(Boolean); } catch { p = []; }
  const cle = /^[A-Za-z0-9]{22}$/.test(p[0] || '') ? p.shift() : '', l = ['fr', 'en'].includes(p.at?.(-1) ?? p[p.length - 1]) ? p.pop() : '';
  return { cle, l, p: p[0] === 'calendrier' ? 'cal' : p[0] && voyage(p[0]) ? 'v' : 'liste', id: p[0] || '' };
}
function ranger() {
  const r = lire(); if (r.l) retenir(r.l);
  const h = lien(r.p === 'cal' ? 'calendrier' : r.p === 'v' ? r.id : '');
  if (location.hash !== h) try { history.replaceState(history.state, '', h); } catch {}
}
function rendre() {
  const r = lire(), v = r.p === 'v' && voyage(r.id);
  page.innerHTML = v ? pageVoyage(v) : r.p === 'cal' ? pageCalendrier() : accueil();
  document.title = v ? typo(tr(v.nom)) : r.p === 'cal' ? L('Calendrier', 'Calendar') : L('Carnet de voyages', 'Travel notebook');
  $('#onglets').innerHTML = [['', 'Voyages', 'photos', r.p !== 'cal'], ['calendrier', 'Calendrier', 'cal', r.p === 'cal']].map(([h, l, i, c]) => `<a href="${esc(lien(h))}"${c ? ' aria-current="page"' : ''}><span class="n">${ic(i)}</span>${l}</a>`).join('');
  traduire(page); traduire($('#onglets'));
}
let avant = null;
function naviguer() {
  const n = lire();
  if (n.cle && n.cle !== CLE) return demarrer();
  ranger(); fermer(); if ($('#visionneuse').open) $('#visionneuse').close();
  const r = lire(), a = avant || r; avant = r;
  S.scroll[a.p + a.id] = scrollY;
  const memeV = a.p === r.p && a.id === r.id, id = r.p === 'v' ? r.id : a.p === 'v' ? a.id : null;
  const nommer = () => { const e = id && ($(`.bande[data-v="${CSS.escape(id)}"] img`) || $('.une img')); if (e) e.style.viewTransitionName = 'photo'; };
  const faire = () => { rendre(); if (!memeV) scrollTo(0, r.p === 'liste' && a.p === 'v' ? S.scroll.liste || 0 : 0); };
  if (document.startViewTransition && !memeV && !calme() && (r.p === 'v') !== (a.p === 'v')) { nommer(); document.startViewTransition(() => { faire(); nommer(); }).finished.finally(() => $$('img[style*="view-transition"]').forEach(e => e.style.viewTransitionName = '')); }
  else faire();
  if (!memeV) page.focus({ preventScroll: true });
}
const aller = r => { if (location.hash === lien(r)) rendre(); else location.hash = lien(r); };

/* ---------- messages et feuilles ---------- */
let motT;
const mot = m => { const e = $('#mot'); e.textContent = typo(m); e.classList.add('vu'); clearTimeout(motT); motT = setTimeout(() => e.classList.remove('vu'), 3200); };
const feuille = $('#feuille');
const fermer = () => { if (feuille.open) feuille.close(); };
function ouvrir(titre, corps) { feuille.innerHTML = `<header><h2 id="feuille-titre">${T(titre)}</h2><button class="rond" data-a="fermer" aria-label="Fermer">${ic('croix')}</button></header>${corps}`; traduire(feuille); if (!feuille.open) feuille.showModal(); feuille.scrollTop = 0; }
feuille.addEventListener('click', e => { if (e.target === feuille) fermer(); });
function menu() {
  const m = document.documentElement.dataset.mode || '';
  ouvrir('Menu', `<div class="dedans"><div class="champ"><span>Langue</span><div class="segment">${[['fr', 'Français'], ['en', 'English']].map(([k, l]) => `<button data-a="langue" data-l="${k}" data-menu="1" lang="${k}" aria-pressed="${langue === k}">${l}</button>`).join('')}</div></div><div class="champ"><span>Apparence</span><div class="segment">${[['', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']].map(([k, l]) => `<button data-a="mode" data-m="${k}" aria-pressed="${m === k}">${l}</button>`).join('')}</div></div><div class="choix"><button data-a="credits">${ic('image')}Crédits photos</button></div></div>`);
}
function credits() {
  ouvrir('Crédits photos', `<div class="dedans"><p>Photos publiées sur Wikimedia Commons, recadrées et compressées pour cette page. Fonds de carte : Natural Earth.</p><ul class="credits">${Object.values(D.credits).map(([l, a, li, f]) => `<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replace(/ /g, '_'))}" target="_blank" rel="noopener">${T(l)}</a><br><span>${esc(a)}, ${esc(tr(li))}</span></li>`).join('')}</ul></div>`);
}
function visionneuse(p) {
  const d = $('#visionneuse'), [l, a, li] = D.credits[p];
  d.innerHTML = `<div><button class="rond" data-a="fermer-photo" aria-label="Fermer">${ic('croix')}</button></div><img src="${esc(src(p))}" alt="${T(l)}"><p>${T(l)}<span>${esc(`Photo ${a}, ${tr(li)}, via Wikimedia Commons`)}</span></p>`;
  traduire(d); if (!d.open) d.showModal();
}
async function partager(r) {
  const url = adresse(r), v = r && voyage(r);
  if (navigator.share) { try { await navigator.share({ title: v ? typo(tr(v.nom)) : document.title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); mot(L('Lien copié', 'Link copied')); }
  catch { ouvrir(L('Lien à copier', 'Link to copy'), `<div class="dedans"><textarea id="a-copier" rows="4" readonly>${esc(url)}</textarea></div>`); $('#a-copier').select(); }
}

/* ---------- ouverture du carnet ---------- */
async function dechiffrer(cle) {
  const r = await fetch(document.body.dataset.contenu); if (!r.ok) throw new Error('reseau');
  const b = new Uint8Array(await r.arrayBuffer()), h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(cle));
  const k = await crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['decrypt']);
  let t; try { t = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k, b.subarray(12)); } catch { return null; }
  return JSON.parse(new TextDecoder().decode(t));
}
function porte(panne) {
  document.body.classList.add('ferme'); $('#onglets').innerHTML = '';
  page.innerHTML = panne
    ? `<section class="porte"><h1>${T(L('Connexion perdue', 'Connection lost'))}</h1><p>${T(L("Le carnet n'a pas pu se charger. Vérifie ta connexion, puis réessaie.", 'The notebook could not load. Check your connection, then try again.'))}</p><button class="btn" data-a="reessayer">${L('Réessayer', 'Try again')}</button></section>`
    : `<section class="porte"><h1>${T(L('Le lien est incomplet', 'The link is incomplete'))}</h1><p>${T(L("Il manque la fin de l'adresse, celle qui ouvre le carnet. Colle ici le lien entier que tu as reçu.", 'The end of the address is missing, and that is the part that opens the notebook. Paste the full link you received here.'))}</p><form data-f="porte"><label for="colle">${L('Lien reçu', 'Link you received')}</label><input id="colle" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url"><p class="erreur" role="alert" hidden></p><button class="btn">${L('Ouvrir', 'Open')}</button></form><div class="pied">${boutonLangue()}</div></section>`;
}
async function demarrer() {
  const l = lire(), cle = l.cle || memoire('cle'); if (l.l) retenir(l.l);
  if (!cle) return porte();
  let d; try { d = await dechiffrer(cle); } catch { return porte(true); }
  if (!d) { if (!l.cle) try { localStorage.removeItem('cle'); } catch {} return porte(); }
  D = d; CLE = cle; DICO = new Map(d.en.map(([f, e]) => [norm(f), e]));
  try { localStorage.setItem('cle', cle); } catch {}
  document.body.classList.remove('ferme'); ranger(); avant = lire(); rendre();
}

/* ---------- actions ---------- */
const A = {
  langue: e => { retenir(e.l); if (!CLE) return porte(); const y = scrollY; rendre(); scrollTo(0, y); if (e.menu) menu(); else $('.langue')?.focus({ preventScroll: true }); },
  menu, credits, fermer, partager: e => partager(e.r), aller: e => aller(e.r), reessayer: () => demarrer(),
  mode: e => { const h = document.documentElement; if (e.m) h.dataset.mode = e.m; else delete h.dataset.mode; try { e.m ? localStorage.setItem('apparence', e.m) : localStorage.removeItem('apparence'); } catch {} menu(); },
  an: e => { S.an += +e.n; const y = scrollY; rendre(); scrollTo(0, y); $(`[data-a="an"][data-n="${e.n}"]`)?.focus({ preventScroll: true }); },
  'voir-photo': e => visionneuse(e.p), 'fermer-photo': () => $('#visionneuse').close()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, i = $('input', f), m = $('.erreur', f), t = i.value.trim(), cle = lire('#' + (t.includes('#') ? t.split('#').pop() : t)).cle;
  const non = x => { m.textContent = typo(x); m.hidden = false; };
  if (!cle) return non(L("Ce lien n'a pas la partie après le #.", 'This link has nothing after the # sign.'));
  let d; try { d = await dechiffrer(cle); } catch { return non(L('Pas de connexion. Réessaie dans un instant.', 'No connection. Try again in a moment.')); }
  if (!d) return non(L("Ce lien n'est plus valable. Demande-moi le nouveau.", 'This link no longer works. Ask me for the new one.'));
  const h = '#' + (t.includes('#') ? t.split('#').pop() : t); if (location.hash === h) demarrer(); else location.hash = h;
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches?.('details.jour')) S.jours[d.open ? 'add' : 'delete'](d.dataset.j); }, true);
addEventListener('hashchange', () => CLE ? naviguer() : demarrer());
demarrer();
})();
