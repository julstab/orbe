// Banques connues : [nom, domaine du site, couleur, identifiant de l'appli Android (facultatif, vérifié sur le Play Store),
//   lien que l'appli accepte (facultatif, essayé par JR sur son téléphone le 2026-12-05)].
// Logos des banques : icône du site de la banque (service d'icônes de Google, sans fichier dans le site).
// Un monogramme coloré s'affiche dessous : il reste visible tant que l'icône n'est pas chargée, ou hors ligne.
const BANKS = [
  [/populaire/, 'banquepopulaire.fr', '#0b4ea2', 'fr.banquepopulaire.cyberplus'],
  [/credit mutuel/, 'creditmutuel.fr', '#cf0a2c', 'com.cm_prod.bad'],
  [/societe generale/, 'sg.fr', '#e9041e'],
  [/bourso/, 'boursobank.com', '#d6006f', 'com.boursorama.android.clients', 'https://clients.boursobank.com/'],
  [/bforbank/, 'bforbank.com', '#2f2f3a', 'com.bforbank.android'],
  [/fortuneo/, 'fortuneo.fr', '#00995c', 'com.fortuneo.android', 'https://mabanque.fortuneo.fr/'],
  [/revolut/, 'revolut.com', '#191c1f', 'com.revolut.revolut', 'revolut://open'],
  [/\bn26\b/, 'n26.com', '#2f8f7c', 'de.number26.android'],
  [/deblock/, 'deblock.com', '#3a3a3a', 'com.deblock.deblockapp'],
  [/trade republic/, 'traderepublic.com', '#1a1a1a', 'de.traderepublic.app', 'traderepublic://open'],
  [/hello ?bank/, 'www.hellobank.fr', '#0096d6', 'fr.bnpp.digitalbanking'], // sans « www », Google n'a pas d'icône
  [/credit agricole/, 'credit-agricole.fr', '#00848a'],
  [/caisse d.?epargne/, 'caisse-epargne.fr', '#c4001a'],
  [/banque postale/, 'labanquepostale.fr', '#0f3c8c'],
  [/\blcl\b/, 'lcl.fr', '#003c85'],
  [/bnp/, 'mabanque.bnpparibas', '#00875a'],
  [/\bcic\b/, 'cic.fr', '#00468c'],
  [/\bing\b/, 'ing.fr', '#e05400'],
  [/hsbc/, 'hsbc.fr', '#c50010'],
  [/monabanq/, 'monabanq.com', '#008f88'],
];
const PALETTE = ['#0f766e', '#4f46e5', '#c2410c', '#be185d', '#0369a1', '#7c3aed', '#15803d', '#b45309'];

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function initials(name) {
  const words = String(name).replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(w => w.length > 2 || /\d/.test(w));
  if (!words.length) return '€';
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0][0]).toUpperCase();
}

const findBank = account => {
  const n = norm(account.bank || account.name || '');
  return BANKS.find(([re]) => re.test(n)) ?? BANKS.find(([re]) => re.test(norm(account.name)));
};

// Banques où une opération saisie est pointée d'office (demande de JR) : elle y apparaît tout de suite.
const POINTED = ['revolut.com', 'traderepublic.com'];
export const pointedByDefault = account => !!account && POINTED.includes(findBank(account)?.[1]);

// Lien qui ouvre l'appli de la banque d'un compte, sur Android seulement (null ailleurs, ou appli inconnue).
// Chrome n'ouvre une appli que par un lien qu'elle accepte, donné à elle seule (package). Sans lien connu, on lui
// donne le site de la banque. Si l'appli refuse le lien, Chrome ouvre sa fiche Play Store, d'où « Ouvrir » la lance.
export function bankAppLink(account) {
  const [, domain, , app, link] = findBank(account) ?? [];
  if (!app || !/Android/i.test(navigator.userAgent)) return null;
  const [, scheme, rest] = (link ?? `https://${domain}/`).match(/^([a-z]+):\/\/(.*)$/);
  return `intent://${rest}#Intent;scheme=${scheme};package=${app};end`;
}

// HTML du logo d'un compte (taille en px).
export function bankLogo(account, size = 40) {
  const label = account.bank || account.name || '';
  const n = norm(label);
  const hit = findBank(account);
  let color = hit?.[2];
  if (!color) {
    let h = 0;
    for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    color = PALETTE[h % PALETTE.length];
  }
  const img = hit
    ? `<img src="https://www.google.com/s2/favicons?domain=${hit[1]}&amp;sz=64" alt="" loading="lazy" referrerpolicy="no-referrer" onload="this.classList.add('ok')" onerror="this.remove()">`
    : '';
  return `<span class="bank-logo" style="--logo:${size}px;--logo-bg:${color}" aria-hidden="true"><b>${esc(initials(label))}</b>${img}</span>`;
}
