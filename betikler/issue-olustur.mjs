#!/usr/bin/env node
// Plan dosyasından (plan.json) GitHub etiketleri, milestone'ları, bağımlılıkları birbirine bağlı issue'ları
// ve sabitlenmiş bir ana plan issue'su üretir.
//
// Kullanım:
//   node issue-olustur.mjs <plan.json> --kuru            # hiçbir şey açmaz, gövdeleri <plan>.onizleme/ altına yazar
//   node issue-olustur.mjs <plan.json> [--repo sahip/ad] # gerçekten açar
//   seçenekler: --sabitleme-yok (ana plan issue'su sabitlenmez)
//
// Tekrar çalıştırmak güvenlidir: açılan issue numaraları <plan>.sonuc.json'a yazılır, ikinci çalıştırmada
// yeni issue açılmaz, yalnız gövdeler (bağımlılık numaraları dahil) güncellenir. Plan biçimi: ornek-plan.json.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

// ---------- argümanlar ----------
const argv = process.argv.slice(2);
const planYolu = argv.find((a) => !a.startsWith('--'));
const kuru = argv.includes('--kuru');
const sabitle = !argv.includes('--sabitleme-yok');
const repoArg = argv.includes('--repo') ? argv[argv.indexOf('--repo') + 1] : null;

if (!planYolu) {
  console.error('Kullanım: node issue-olustur.mjs <plan.json> [--kuru] [--repo sahip/ad] [--sabitleme-yok]');
  process.exit(1);
}

const plan = JSON.parse(readFileSync(planYolu, 'utf8'));
const kok = join(dirname(planYolu), basename(planYolu, '.json'));
const sonucYolu = `${kok}.sonuc.json`;
const sonuc = existsSync(sonucYolu) ? JSON.parse(readFileSync(sonucYolu, 'utf8')) : { issues: {}, anaPlan: null };
const kaydetSonuc = () => !kuru && writeFileSync(sonucYolu, JSON.stringify(sonuc, null, 2) + '\n');

// ---------- doğrulama ----------
const issues = plan.issues ?? [];
const milestones = plan.milestones ?? [];
const msByKey = Object.fromEntries(milestones.map((m) => [m.key, m]));
const byKey = Object.fromEntries(issues.map((i) => [i.key, i]));
const hatalar = [];

for (const i of issues) {
  for (const alan of ['key', 'title', 'area', 'priority', 'acceptance']) {
    if (!i[alan]) hatalar.push(`${i.key ?? '?'}: "${alan}" eksik`);
  }
  if (!Array.isArray(i.tasks) || i.tasks.length === 0) hatalar.push(`${i.key}: "tasks" boş`);
  if (i.priority && !/^P[0-2]$/.test(i.priority)) hatalar.push(`${i.key}: öncelik P0, P1 ya da P2 olmalı`);
  if (i.milestone && !msByKey[i.milestone]) hatalar.push(`${i.key}: milestone "${i.milestone}" planda yok`);
  for (const d of i.dependsOn ?? []) if (!byKey[d]) hatalar.push(`${i.key}: bağımlılık "${d}" planda yok`);
}
if (new Set(issues.map((i) => i.key)).size !== issues.length) hatalar.push('aynı "key" iki kez kullanılmış');

// döngü denetimi
const ziyaret = {};
const dongu = (k, yol) => {
  if (ziyaret[k] === 'bitti') return;
  if (ziyaret[k] === 'yolda') { hatalar.push(`bağımlılık döngüsü: ${[...yol, k].join(' → ')}`); return; }
  ziyaret[k] = 'yolda';
  for (const d of byKey[k]?.dependsOn ?? []) if (byKey[d]) dongu(d, [...yol, k]);
  ziyaret[k] = 'bitti';
};
issues.forEach((i) => dongu(i.key, []));

if (hatalar.length) {
  console.error('✗ Plan geçersiz:\n  - ' + hatalar.join('\n  - '));
  process.exit(1);
}

// bekleyenler (ters bağımlılık)
const bekleyenler = Object.fromEntries(issues.map((i) => [i.key, []]));
for (const i of issues) for (const d of i.dependsOn ?? []) bekleyenler[d].push(i.key);

// ---------- gh yardımcıları ----------
function gh(args, { izinliHata = false } = {}) {
  if (kuru) {
    console.log('  [kuru] gh ' + args.map((a) => (/\s/.test(a) ? JSON.stringify(a) : a)).join(' '));
    return '';
  }
  const r = spawnSync('gh', args, { encoding: 'utf8' });
  if (r.error) { console.error('✗ gh çalıştırılamadı: ' + r.error.message); process.exit(1); }
  if (r.status !== 0 && !izinliHata) {
    console.error(`✗ gh ${args.slice(0, 3).join(' ')} başarısız:\n${r.stderr}`);
    process.exit(1);
  }
  return (r.stdout ?? '').trim();
}

let geciciSayac = 0;
function govdeDosyasi(metin) {
  const yol = join(tmpdir(), `issue-govde-${process.pid}-${geciciSayac++}.md`);
  writeFileSync(yol, metin);
  geciciler.push(yol);
  return yol;
}
const geciciler = [];
process.on('exit', () => geciciler.forEach((y) => rmSync(y, { force: true })));

const repo = repoArg ?? (kuru ? 'sahip/repo' : gh(['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']));
const R = ['--repo', repo];

// ---------- metin üretimi ----------
const harita = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'c', Ğ: 'g', Ö: 'o', Ş: 's', Ü: 'u' };
const slug = (i) =>
  i.slug ??
  i.title
    .replace(/^\[[^\]]*\]\s*/, '')
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (c) => harita[c])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 4)
    .join('-');

const kisi = (a) => (a ? '@' + a.replace(/^@/, '') : '—');
const no = (key) => sonuc.issues[key];
const ref = (key) => (no(key) ? `#${no(key)}` : `«${key}»`);
const msBaslik = (key) => {
  const m = msByKey[key];
  return m ? (m.due ? `${m.title} · ${m.due}` : m.title) : null;
};

function issueGovdesi(i) {
  const n = no(i.key);
  const ust = [`**Sorumlu:** ${kisi(i.assignee)}`];
  if (i.window) ust.push(`**Zaman:** ${i.window}`);
  if (i.milestone) ust.push(`**Kontrol noktası:** ${msBaslik(i.milestone)}`);
  ust.push(`**Öncelik:** ${i.priority}`);

  const bolumler = [ust.join(' · ')];
  if (i.why) bolumler.push(`### Neden\n${i.why}`);
  bolumler.push(`### Yapılacaklar\n${i.tasks.map((t) => `- [ ] ${t}`).join('\n')}`);
  bolumler.push(`### Kabul ölçütü\n${i.acceptance}`);
  if (i.outOfScope) bolumler.push(`### Kapsam dışı\n${i.outOfScope}`);

  const once = i.dependsOn ?? [];
  bolumler.push(
    '### Önce bitmesi gerekenler\n' +
      (once.length ? once.map((d) => `- ${ref(d)} ${byKey[d].title}`).join('\n') : '- Yok — **hemen başlanabilir**'),
  );
  const sonra = bekleyenler[i.key];
  bolumler.push('### Bunu bekleyenler\n' + (sonra.length ? sonra.map((d) => `- ${ref(d)} ${byKey[d].title}`).join('\n') : '- —'));

  const dal = `${i.area}/${n ?? '<no>'}-${slug(i)}`;
  bolumler.push(
    '### Çalışma\n' +
      `- Dal: \`${dal}\` (main'den)\n` +
      '- Her "Yapılacaklar" maddesi ayrı commit; PR squash edilmeden birleştirilir.\n' +
      `- PR açıklamasına \`Closes #${n ?? '<no>'}\` yaz.\n` +
      '- Bağımlılık bitmediyse mock ile ilerle, bloklanma.' +
      (sonuc.anaPlan ? `\n- Ana plan: #${sonuc.anaPlan}` : ''),
  );
  return bolumler.join('\n\n') + '\n';
}

function anaPlanGovdesi() {
  const p = plan.master ?? {};
  const s = [];
  s.push(p.intro ?? 'Tüm işin tek sayfalık haritası. Her kişi kendi tablosunu yukarıdan aşağı izler; "Bekler" sütunundaki iş bitmeden mock ile ilerlenir.');
  s.push('**Akış:** issue → dal `<alan>/<no>-<ad>` → her adım bir commit → PR (`Closes #no`).');

  if (milestones.length) {
    s.push(
      '## Kontrol noktaları\n| Milestone | Tarih | Geçme ölçütü |\n|---|---|---|\n' +
        milestones.map((m) => `| ${m.title} | ${m.due ?? '—'} | ${m.criteria ?? '—'} |`).join('\n'),
    );
  }

  const hemen = issues.filter((i) => !(i.dependsOn ?? []).length);
  s.push('## Hemen başlanabilecekler\n' + hemen.map((i) => `- ${kisi(i.assignee)}: ${ref(i.key)} ${i.title} (${i.priority})`).join('\n'));

  const kisiler = [...new Set(issues.map((i) => i.assignee ?? ''))];
  const sira = (i) => [i.milestone ? milestones.findIndex((m) => m.key === i.milestone) : 99, i.priority];
  for (const k of kisiler) {
    const liste = issues
      .filter((i) => (i.assignee ?? '') === k)
      .sort((a, b) => {
        const [am, ap] = sira(a), [bm, bp] = sira(b);
        return am - bm || ap.localeCompare(bp);
      });
    s.push(
      `## ${k ? kisi(k) : 'Atanmamış'}\n| Issue | Zaman | Öncelik | Kontrol noktası | Bekler |\n|---|---|---|---|---|\n` +
        liste
          .map((i) => `| - [ ] ${ref(i.key)} ${i.title} | ${i.window ?? '—'} | ${i.priority} | ${i.milestone ?? '—'} | ${(i.dependsOn ?? []).map(ref).join(', ') || '—'} |`)
          .join('\n'),
    );
  }
  return s.join('\n\n') + '\n';
}

// ---------- 1. etiketler ----------
console.log(`\n▸ Repo: ${repo}${kuru ? '  (KURU ÇALIŞMA — hiçbir şey açılmayacak)' : ''}`);
console.log('\n▸ Etiketler');
const varsayilanRenk = { P0: 'b60205', P1: 'd93f0b', P2: 'fbca04', takip: '5319e7' };
const etiketler = new Map((plan.labels ?? []).map((l) => [l.name, l]));
for (const i of issues) {
  const alanEtiketi = `alan: ${i.area}`;
  if (!etiketler.has(alanEtiketi)) etiketler.set(alanEtiketi, { name: alanEtiketi, color: '1d76db' });
  if (!etiketler.has(i.priority)) etiketler.set(i.priority, { name: i.priority, color: varsayilanRenk[i.priority] });
}
if (!etiketler.has('takip')) etiketler.set('takip', { name: 'takip', color: varsayilanRenk.takip, description: 'Takip/plan issue’su; PR ile kapanmaz' });
for (const l of etiketler.values()) {
  const args = ['label', 'create', l.name, ...R, '--force', '--color', (l.color ?? 'ededed').replace('#', '')];
  if (l.description) args.push('--description', l.description);
  gh(args);
  if (!kuru) console.log(`  ✓ ${l.name}`);
}

// ---------- 2. milestone'lar ----------
console.log("\n▸ Milestone'lar");
const mevcutMs = kuru ? [] : JSON.parse(gh(['api', `repos/${repo}/milestones?state=all&per_page=100`]) || '[]').map((m) => m.title);
for (const m of milestones) {
  if (mevcutMs.includes(m.title)) { console.log(`  = ${m.title} (zaten var)`); continue; }
  const args = ['api', '-X', 'POST', `repos/${repo}/milestones`, '-f', `title=${m.title}`];
  if (m.criteria) args.push('-f', `description=Geçme ölçütü: ${m.criteria}`);
  if (m.due) args.push('-f', `due_on=${m.due}T23:59:59Z`);
  gh(args);
  if (!kuru) console.log(`  ✓ ${m.title}`);
}

// ---------- 3. issue'lar (1. tur: aç) ----------
console.log("\n▸ Issue'lar — 1. tur (açılış)");
let sahte = 1000;
for (const i of issues) {
  if (no(i.key)) { console.log(`  = #${no(i.key)} ${i.title} (zaten açık)`); continue; }
  const args = ['issue', 'create', ...R, '--title', i.title, '--body-file', govdeDosyasi(issueGovdesi(i)),
    '--label', `alan: ${i.area}`, '--label', i.priority];
  for (const l of i.labels ?? []) args.push('--label', l);
  if (i.milestone) args.push('--milestone', msByKey[i.milestone].title);
  if (i.assignee) args.push('--assignee', i.assignee.replace(/^@/, ''));
  const url = gh(args);
  const n = kuru ? ++sahte : Number(url.match(/\/issues\/(\d+)/)?.[1]);
  if (!n) { console.error(`✗ Issue numarası okunamadı: ${url}`); process.exit(1); }
  sonuc.issues[i.key] = n;
  kaydetSonuc();
  console.log(`  ✓ #${n} ${i.title}`);
}

// ---------- 4. ana plan issue'su ----------
console.log("\n▸ Ana plan issue'su");
const anaBaslik = plan.master?.title ?? '📋 Ana plan';
if (sonuc.anaPlan) {
  gh(['issue', 'edit', String(sonuc.anaPlan), ...R, '--body-file', govdeDosyasi(anaPlanGovdesi())]);
  console.log(`  ↻ #${sonuc.anaPlan} güncellendi`);
} else {
  const url = gh(['issue', 'create', ...R, '--title', anaBaslik, '--body-file', govdeDosyasi(anaPlanGovdesi()), '--label', 'takip']);
  sonuc.anaPlan = kuru ? ++sahte : Number(url.match(/\/issues\/(\d+)/)?.[1]);
  kaydetSonuc();
  if (sabitle) gh(['issue', 'pin', String(sonuc.anaPlan), ...R], { izinliHata: true });
  console.log(`  ✓ #${sonuc.anaPlan} ${anaBaslik}${sabitle ? ' (sabitlendi)' : ''}`);
}

// ---------- 5. issue'lar (2. tur: numaraları yerleştir) ----------
console.log("\n▸ Issue'lar — 2. tur (bağımlılık numaraları ve dal adları)");
for (const i of issues) {
  gh(['issue', 'edit', String(no(i.key)), ...R, '--body-file', govdeDosyasi(issueGovdesi(i))]);
  if (!kuru) console.log(`  ↻ #${no(i.key)}`);
}

// ---------- önizleme ----------
if (kuru) {
  const klasor = `${kok}.onizleme`;
  rmSync(klasor, { recursive: true, force: true });
  mkdirSync(klasor, { recursive: true });
  writeFileSync(join(klasor, '00-ana-plan.md'), `# ${anaBaslik}\n\n${anaPlanGovdesi()}`);
  issues.forEach((i) => writeFileSync(join(klasor, `${no(i.key)}-${i.key}.md`), `# ${i.title}\n\n${issueGovdesi(i)}`));
  console.log(`\n✓ Kuru çalışma bitti. ${issues.length} issue + ana plan önizlemesi: ${klasor}`);
  console.log('  Gerçekten açmak için aynı komutu --kuru olmadan çalıştır.');
} else {
  console.log(`\n✓ Bitti. ${issues.length} issue, ana plan #${sonuc.anaPlan}. Numaralar: ${sonucYolu}`);
}
