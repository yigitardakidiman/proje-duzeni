# proje-duzeni

Bir projeye düzenli çalışma iskeleti kuran Claude Code skill'i:

- **Bilgi tabanı (`docs/`)**: başlangıç, mimari, yol haritası, parça başına durum notları, rehberler
- **Karar kayıtları**: ADR şablonu (Bağlam → Seçenekler → Karar → Sonuç) ve numaralı kullanıcı kararları
- **GitHub şablonları**: görev ve hata issue şablonu, PR şablonu
- **Plandan issue üretimi**: `plan.json`'dan etiketler, milestone'lar, bağımlılıkları birbirine bağlı issue'lar ve
  sabitlenmiş ana plan issue'su
- **CLAUDE.md kuralları**: "önce not sonra kod", "kod değişirse durum notu", "yapısal karar → ADR", "bir issue = bir dal = bir PR"

## Kurulum

```powershell
git clone https://github.com/yigitardakidiman/proje-duzeni "$env:USERPROFILE\.claude\skills\proje-duzeni"
```

macOS / Linux: `git clone https://github.com/yigitardakidiman/proje-duzeni ~/.claude/skills/proje-duzeni`

Gereken: [GitHub CLI](https://cli.github.com/) (`gh auth login` yapılmış) ve Node.js 18+.

## Kullanım

Herhangi bir projede Claude Code'a:

- `/proje-duzeni kur` → `docs/`, `.github/` şablonları ve `CLAUDE.md` kuralları, depo okunarak doldurulur
- `/proje-duzeni plandan issue çıkar` → planı `docs/plan/plan.json`'a çevirir, önce kuru çalıştırıp gösterir, onayla açar
- `/proje-duzeni bunu ADR olarak yaz` → yeni karar kaydı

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

Her issue: sorumlu · kontrol noktası · öncelik, **Neden** (kaynak nota bağlı), **Yapılacaklar**, tek cümlelik
**Kabul ölçütü**, **Kapsam dışı**, **Önce bitmesi gerekenler**, **Bunu bekleyenler**, **Çalışma** (dal adı, `Closes #no`).
