# proje-duzeni

[English](README.md) · **Türkçe**

Bir projeye düzenli çalışma iskeleti kuran ajan skill'i. [Agent Skills](https://agentskills.io) biçiminde yazıldığı için
**Claude Code, Codex, Antigravity ve Gemini CLI** aynı dosyayı kullanır.

- **Bilgi tabanı (`docs/`)**: başlangıç, mimari, yol haritası, parça başına durum notları, rehberler
- **Karar kayıtları**: ADR şablonu (Bağlam → Seçenekler → Karar → Sonuç) ve numaralı kullanıcı kararları
- **GitHub şablonları**: görev ve hata issue şablonu, PR şablonu
- **Plandan issue üretimi**: `plan.json`'dan etiketler, milestone'lar, bağımlılıkları birbirine bağlı issue'lar ve
  sabitlenmiş ana plan issue'su
- **Ajan kuralları (`AGENTS.md`)**: "önce not sonra kod", "kod değişirse durum notu", "yapısal karar → ADR",
  "bir issue = bir dal = bir PR", "her adım bir commit". `CLAUDE.md` ve `GEMINI.md` yalnız `@AGENTS.md` satırıyla buna yönlendirilir,
  kurallar tek yerde kalır.

## Kurulum

Gereken: Node.js 18+ ve [GitHub CLI](https://cli.github.com/) (`gh auth login` yapılmış).

1. Kiti bir kez klonla:

```powershell
git clone https://github.com/yigitardakidiman/proje-duzeni "$env:USERPROFILE\.claude\skills\proje-duzeni"
```

macOS / Linux: `git clone https://github.com/yigitardakidiman/proje-duzeni ~/.claude/skills/proje-duzeni`

2. Bilgisayardaki diğer ajanlara tanıt:

```powershell
node "$env:USERPROFILE\.claude\skills\proje-duzeni\betikler\kur.mjs"
```

Betik hangi ajanların kurulu olduğuna bakar ve her birinin skill klasörüne kiti koyar:

| Ajan | Klasör | Yöntem |
|---|---|---|
| Claude Code | `~/.claude/skills/` | kitin kendisi |
| Codex | `~/.codex/skills/`, `~/.agents/skills/` | bağlantı (junction/symlink) |
| Antigravity | `~/.gemini/config/skills/`, `~/.gemini/antigravity-cli/skills/` | kopya (bağlantıyı izlemiyor) |
| Gemini CLI | `~/.gemini/skills/` | kopya |

Bağlantılar `git pull` ile kendiliğinden güncellenir. **Kopyalar için `git pull`'dan sonra `kur.mjs`'i yeniden çalıştır.**
Ajanları yeniden başlat; Codex ve Antigravity yeni skill'i yeni oturumda görür.

Diğer seçenekler: `--kuru` (yalnız göster), `--kopya` (her yere kopya), `--kaldir` (kurduklarını kaldır).

### Proje içine kurmak

Ekip arkadaşları da kullansın diye ya da global skill'i görmeyen bir ajan için (Antigravity IDE bazı sürümlerde
yalnız proje skill'lerini tarıyor; Cursor gibi `.agents/skills` okuyan araçlar):

```powershell
node "$env:USERPROFILE\.claude\skills\proje-duzeni\betikler\kur.mjs" --proje .
```

Kit projenin `.agents/skills/` ve `.claude/skills/` klasörlerine kopyalanır; commit'lersen ekip de kullanır.

## Kullanım

Herhangi bir projede ajana skill'in adıyla ya da doğal dille söyle (Claude Code'da `/proje-duzeni`):

- "projeye düzen kur" → `docs/`, `.github/` şablonları ve `AGENTS.md` kuralları, depo okunarak doldurulur
- "plandan issue çıkar" → planı `docs/plan/plan.json`'a çevirir, önce kuru çalıştırıp gösterir, onayla açar
- "bunu ADR olarak yaz" → yeni karar kaydı

Betiği elle de çalıştırabilirsin:

```powershell
node betikler/issue-olustur.mjs docs/plan/plan.json --kuru
```

```powershell
node betikler/issue-olustur.mjs docs/plan/plan.json --repo sahip/ad
```

`--kuru` hiçbir şey açmaz, gövdeleri `plan.onizleme/` altına yazar. Gerçek çalıştırma numaraları
`plan.sonuc.json`'a kaydeder; tekrar çalıştırmak yeni issue açmaz, yalnız gövdeleri günceller. Plan biçimi:
[`betikler/ornek-plan.json`](betikler/ornek-plan.json).

## Issue kalıbı

Plan, tek başına doğrulanabilen en küçük parçalara bölünür: issue başına 1–4 adım, adım başına bir commit. Adım
commit'leri `main`'de kalsın diye PR'lar squash edilmeden birleştirilir.

Her issue: sorumlu · kontrol noktası · öncelik, **Neden** (kaynak nota bağlı), **Yapılacaklar**, tek cümlelik
**Kabul ölçütü**, **Kapsam dışı**, **Önce bitmesi gerekenler**, **Bunu bekleyenler**, **Çalışma** (dal adı, `Closes #no`).
