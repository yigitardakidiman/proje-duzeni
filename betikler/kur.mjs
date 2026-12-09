#!/usr/bin/env node
// proje-duzeni skill'ini bu bilgisayardaki ajanlara tanıtır. Kit tek yerde durur (git clone), diğer ajanların
// skill klasörlerine bağlantı (Windows'ta junction, yönetici izni gerekmez) kurulur; `git pull` hepsini günceller.
//
// Kullanım:
//   node betikler/kur.mjs                  # bulunan ajanlara kullanıcı düzeyinde bağla
//   node betikler/kur.mjs --kuru           # ne yapılacağını göster, dokunma
//   node betikler/kur.mjs --kopya          # bağlantı yerine kopyala (bağlantıyı izlemeyen ajan için)
//   node betikler/kur.mjs --proje <yol>    # projenin içine kopyala (.agents/skills + .claude/skills); ekip ve
//                                          #   global skill'i görmeyen ajanlar (ör. Antigravity IDE) için
//   node betikler/kur.mjs --kaldir         # bu betiğin kurduğu bağlantıları/kopyaları kaldır
//   seçenekler: --zorla (hedefte başka bir klasör varsa üzerine yaz)

import { cpSync, existsSync, lstatSync, mkdirSync, readlinkSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AD = 'proje-duzeni';
const KAYNAK = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EV = homedir();
const argv = process.argv.slice(2);
const bayrak = (b) => argv.includes(b);
const kuru = bayrak('--kuru'), kopya = bayrak('--kopya'), kaldir = bayrak('--kaldir'), zorla = bayrak('--zorla');
const projeYolu = bayrak('--proje') ? argv[argv.indexOf('--proje') + 1] : null;

// Ajan → kurulu olduğunu gösteren klasör(ler) → okuduğu kullanıcı düzeyi skill klasörleri.
// Kaynaklar: code.claude.com/docs/en/skills · developers.openai.com/codex/skills · antigravity.google/docs/skills
// Hedef sonekleri: ? = yalnız üst klasör varsa · ! = bağlantı yerine her zaman kopya
const AJANLAR = [
  { ad: 'Claude Code', iz: ['.claude'], hedefler: ['.claude/skills'] },
  { ad: 'Codex', iz: ['.codex'], hedefler: ['.codex/skills', '.agents/skills'] },
  // Antigravity bağlantıyı (junction/symlink) izlemiyor (2026-12-09'da agy ile denendi): her zaman kopya.
  { ad: 'Antigravity', iz: ['.gemini/antigravity', '.gemini/antigravity-cli', '.gemini/config'],
    hedefler: ['.gemini/config/skills!', '.gemini/antigravity-cli/skills?!'] },
  // Gemini CLI denenmedi; Antigravity ile aynı aileden olduğu için güvenli taraf: kopya.
  { ad: 'Gemini CLI', iz: ['.gemini/settings.json'], hedefler: ['.gemini/skills!'] },
];

const gercek = (p) => { try { return realpathSync(p); } catch { return null; } };
const kaynakGercek = gercek(KAYNAK);
const log = (isaret, metin) => console.log(`  ${isaret} ${metin}`);

function bagliMi(hedef) {
  try {
    const st = lstatSync(hedef);
    if (st.isSymbolicLink()) return gercek(hedef) === kaynakGercek;
    return gercek(hedef) === kaynakGercek; // hedef kaynağın kendisi
  } catch { return false; }
}
const kopyaMi = (hedef) => existsSync(join(hedef, '.proje-duzeni-kopya'));

function kur(hedef, { kopyala }) {
  if (gercek(hedef) === kaynakGercek && !lstatSync(hedef).isSymbolicLink()) return log('=', `${hedef} (kitin kendisi)`);
  if (bagliMi(hedef) && !kopyala) return log('=', `${hedef} (zaten bağlı)`);
  if (bagliMi(hedef) && kopyala && !kuru) rmSync(hedef, { force: true }); // bağlantıyı kopyaya çevir
  if (existsSync(hedef) || (() => { try { lstatSync(hedef); return true; } catch { return false; } })()) {
    if (!zorla && !kopyaMi(hedef)) return log('!', `${hedef} zaten var ve bu kite bağlı değil; dokunmadım (--zorla ile üzerine yazılır)`);
    if (!kuru) rmSync(hedef, { recursive: true, force: true });
  }
  if (kuru) return log('·', `${kopyala ? 'kopyalanacak' : 'bağlanacak'}: ${hedef}`);
  mkdirSync(dirname(hedef), { recursive: true });
  if (kopyala) {
    cpSync(KAYNAK, hedef, { recursive: true, filter: (s) => !/[\\/]\.git([\\/]|$)/.test(s.slice(KAYNAK.length)) });
    cpSync(join(KAYNAK, 'README.md'), join(hedef, '.proje-duzeni-kopya'));
    log('✓', `kopyalandı: ${hedef}`);
  } else {
    symlinkSync(KAYNAK, hedef, process.platform === 'win32' ? 'junction' : 'dir');
    log('✓', `bağlandı: ${hedef} → ${KAYNAK}`);
  }
}

function sil(hedef) {
  let st;
  try { st = lstatSync(hedef); } catch { return; }
  if (st.isSymbolicLink() && bagliMi(hedef)) {
    if (!kuru) rmSync(hedef, { force: true });
    return log('✓', `bağlantı kaldırıldı: ${hedef}`);
  }
  if (kopyaMi(hedef)) {
    if (!kuru) rmSync(hedef, { recursive: true, force: true });
    return log('✓', `kopya kaldırıldı: ${hedef}`);
  }
  if (gercek(hedef) !== kaynakGercek) log('!', `${hedef} bu betiğin kurduğu bir şey değil; dokunmadım`);
}

console.log(`Kit: ${KAYNAK}${kuru ? '   (KURU — hiçbir şey değişmeyecek)' : ''}\n`);

if (projeYolu) {
  const kok = resolve(projeYolu);
  if (!existsSync(kok)) { console.error(`✗ Proje klasörü yok: ${kok}`); process.exit(1); }
  console.log(`▸ Proje: ${kok}`);
  for (const alt of ['.agents/skills', '.claude/skills']) {
    const hedef = join(kok, alt, AD);
    kaldir ? sil(hedef) : kur(hedef, { kopyala: true });
  }
  if (!kaldir) console.log('\n  Proje kopyası bağlantı değildir: kit güncellenince bu komutu yeniden çalıştır.');
} else {
  let bulunan = 0;
  for (const a of AJANLAR) {
    if (!a.iz.some((p) => existsSync(join(EV, p)))) { console.log(`▸ ${a.ad}: kurulu görünmüyor, atlandı`); continue; }
    bulunan++;
    console.log(`▸ ${a.ad}`);
    for (let h of a.hedefler) {
      const zorunluKopya = h.endsWith('!');
      h = h.replace(/!$/, '');
      const kosullu = h.endsWith('?');
      h = h.replace(/\?$/, '');
      if (kosullu && !existsSync(join(EV, dirname(h)))) continue;
      const hedef = join(EV, h, AD);
      kaldir ? sil(hedef) : kur(hedef, { kopyala: kopya || zorunluKopya });
    }
  }
  if (!bulunan) console.log('\nHiçbir ajan bulunamadı. Proje içine kurmak için: --proje <yol>');
  if (!kaldir && bulunan) {
    console.log('\nKopyalar bağlantı değildir: kiti güncelleyince (git pull) bu komutu yeniden çalıştır.');
    console.log('Ajanları yeniden başlat (Codex ve Antigravity yeni skill\'i ancak yeni oturumda görür).');
    console.log('Antigravity IDE global skill\'i görmezse projeye kur: node betikler/kur.mjs --proje <yol>');
  }
}
