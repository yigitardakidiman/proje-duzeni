---
name: proje-duzeni
description: Bir projeye düzenli çalışma iskeleti kurar ve yürütür. Üç iş yapar. (1) kurulum: docs/ bilgi tabanı (başlangıç, mimari, yol haritası, durum notları, ADR karar kayıtları, kullanıcı kararları), GitHub issue/PR şablonları ve AGENTS.md ajan kuralları (Claude, Codex, Antigravity, Gemini, Cursor ortak). (2) plan → issue: bir plandan etiketleri, milestone'ları, bağımlılıkları birbirine bağlı issue'ları ve sabitlenmiş ana plan issue'sunu açar. (3) karar: yeni bir ADR yazar. Kullanıcı "projeye düzen kur", "vault/ADR kur", "issue'ları oluştur", "plandan issue çıkar", "yol haritası yap", "bunu ADR olarak yaz", "karar kaydı aç" dediğinde ya da skill'i adıyla (proje-duzeni) çağırdığında kullan.
---

# Proje Düzeni

Bu skill ajandan bağımsızdır (Agent Skills biçimi): Claude Code, Codex, Antigravity, Gemini CLI ve benzerleri aynı
talimatı okur. Kitin dosyaları bu dosyanın yanında durur; yolları bu dosyanın bulunduğu klasöre göre çöz:
- `sablonlar/docs/` → projenin `docs/` klasörü (bilgi tabanı)
- `sablonlar/github/` → projenin `.github/` klasörü (issue ve PR şablonları)
- `sablonlar/AGENTS-parcasi.md` → projenin `AGENTS.md`'sine eklenecek kurallar (bütün ajanların ortak kural dosyası)
- `betikler/issue-olustur.mjs` + `betikler/ornek-plan.json` → plandan issue üretimi

Kullanıcının isteğine göre aşağıdaki modlardan birini (ya da sırayla hepsini) uygula. Hangisi istendiği belli değilse sor.

---

## Mod 1 — Kurulum

1. Projenin kökünü bul (`git rev-parse --show-toplevel`). Kökte `docs/`, `.github/ISSUE_TEMPLATE/` , `AGENTS.md`, `CLAUDE.md` ya da `GEMINI.md` zaten varsa
   **üzerine yazma**: neyin var olduğunu söyle, yalnız eksik dosyaları ekle, çakışan dosya için kullanıcıya sor.
2. `sablonlar/docs/` içeriğini `docs/`'a, `sablonlar/github/` içeriğini `.github/`'a kopyala.
3. Kopyaları **boş bırakma**: depoyu oku (README, paket dosyaları, klasör yapısı) ve şunları doldur:
   - `00-baslangic.md`: proje adı (`{{PROJE}}`), ne yaptığı, şu anki odak
   - `01-mimari.md`: gerçek parçalar, kod kökleri, teknolojiler
   - Her ana parça için `docs/durum/<parca>.md` (şablon `_sablon.md`); bilmediğini uydurma, "⬜ doldurulacak" yaz
   - `kararlar/ADR-001-teknoloji-yigini.md`: depoda görülen yığın, "Bağlam" ve "Seçenekler" için kullanıcıya sor ya da
     "geriye dönük kayıt" diye belirt
   - Tarihleri bugünün tarihiyle doldur. `_sablon.md` ve `ADR-000-sablon.md` şablon olarak kalır.
4. **Kurallar tek yerde, `AGENTS.md`'de durur** (Codex, Antigravity, Cursor ve çoğu ajan bunu doğrudan okur):
   - `AGENTS.md` yoksa oluştur, varsa sonuna `sablonlar/AGENTS-parcasi.md` içeriğini ekle (aynı başlık zaten varsa ekleme).
   - Kendi dosyasını okuyan ajanlar için kuralları kopyalama, yönlendir:
     `CLAUDE.md` (Claude Code) ve `GEMINI.md` (Gemini CLI) yoksa tek satır `@AGENTS.md` ile oluştur;
     varsa ve içinde `@AGENTS.md` geçmiyorsa en üste bu satırı ekle. Böylece kural değişince tek dosya güncellenir.
   - Kullanıcı yalnız tek bir ajan kullandığını söylerse diğer yönlendirme dosyalarını oluşturma.
5. Ne kurduğunu dosya listesiyle özetle. Commit'i kullanıcı isterse at.

## Mod 2 — Plan → issue

Hedef: her issue, **tek başına doğrulanabilen en küçük parça**; tek dalda, tek küçük PR'la biter; kabul ölçütü tek
cümleyle doğrulanabilir; bağımlılıklar açık.

**Bölme kuralı.** Her işi şu ikisine göre böl:
- **Böl:** kabul ölçütünde "ve" ile bağlanan iki ayrı sonuç varsa, 4'ten fazla adım çıkıyorsa, birbirinden bağımsız
  ekranlar, uçlar ya da tablolar değişiyorsa ya da bir parçası diğerini beklemeden birleştirilebiliyorsa.
- **Dur:** parça tek başına birleştirilince `main` bozuluyorsa, kendi kabul ölçütü yazılamıyorsa ya da yalnız başka
  bir parçayla anlam kazanıyorsa. Yalnız sayı artsın diye bölme; böyle parçalar aynı issue'da ayrı adım (commit) olur.
- Örnek: "Giriş ekranı ve oturum" → "Giriş formu" · "Oturumu sakla" · "Korumalı yönlendirme".

1. **Planı topla.** Kullanıcının planı (markdown, liste, konuşma) yoksa önce şunları sor ya da `docs/`'tan çıkar:
   hedef, milestone'lar (tarih + "şu çalışıyorsa geçtik" cümlesi), kişiler (GitHub kullanıcı adları), işler.
2. **Planı `plan.json`'a çevir** (biçim: `betikler/ornek-plan.json`). Dosyayı projede `docs/plan/plan.json` olarak kaydet.
   Her iş için:
   - `key`: kısa, benzersiz, kebab-case · `title`: `[Alan] Fiille biten başlık`
   - `area`: dal ve etiket öneki (app, backend, ml, docs, infra…) · `priority`: P0 olmazsa olmaz, P1 önemli, P2 iyi olur
   - `milestone`, `assignee`, isteğe bağlı `window` (zaman aralığı) ve `labels`
   - `why`: neden + ilgili ADR/not yolu · `tasks`: 1–4 somut adım, her biri bir commit · `acceptance`: tek doğrulanabilir cümle
   - `outOfScope`: bilinçli olarak yapılmayanlar · `dependsOn`: önce bitmesi gereken `key`'ler
   Kurallar: her işi yukarıdaki bölme kuralından geçir. Herkesin beklediği şema/sözleşme işlerini P0 ve en başa koy
   ki diğerleri mock ile ilerleyebilsin. Bağımlılık zinciri gereksiz uzunsa kısalt.
3. **Kuru çalıştır ve göster:**
   `node "<bu skill klasörü>/betikler/issue-olustur.mjs" docs/plan/plan.json --kuru`
   Betik planı doğrular (eksik alan, olmayan bağımlılık, döngü) ve gövdeleri `docs/plan/plan.onizleme/` altına yazar.
   Kullanıcıya toplam issue sayısını, listeyi (başlık, kişi, öncelik, bekler) ve ana plan önizlemesini göster.
4. **Kullanıcı onay verirse gerçekten aç** (issue açmak dışarıya dönük bir iştir; onaysız açma):
   `node "<bu skill klasörü>/betikler/issue-olustur.mjs" docs/plan/plan.json [--repo sahip/ad]`
   Betik sırayla etiketleri, milestone'ları ve issue'ları oluşturur, ana plan issue'sunu açıp sabitler, sonra
   ikinci turda her issue'ya bağımlılık numaralarını ve dal adını yazar. Numaralar `docs/plan/plan.sonuc.json`'a
   kaydedilir; tekrar çalıştırmak yeni issue açmaz, yalnız gövdeleri günceller. Plana iş eklenince yeniden çalıştır.
5. `docs/02-yol-haritasi.md`'ye ana plan issue numarasını ve milestone tablosunu yaz. `plan.onizleme/` klasörünü sil.

## Mod 3 — Karar (ADR)

Ne zaman ADR: karar geri alınırsa **birden çok dosyayı, ekranı ya da kişiyi** etkileyecekse (teknoloji, kapsam,
mimari, veri/gizlilik, çalışma düzeni, marka). Buton rengi, tek hata düzeltmesi ADR olmaz; onlar durum notuna ya da commit'e gider.

1. Kullanıcı yeni bir karar söylediyse önce `docs/kararlar/kullanici-kararlari.md`'ye numaralı kayıt ekle (kendi sözlerine yakın).
2. Sıradaki numarayı bul (`docs/kararlar/ADR-*`), `ADR-000-sablon.md`'yi `ADR-NNN-<kisa-ad>.md` olarak kopyala ve doldur:
   **Bağlam** (neden şimdi), **Seçenekler** (kısaca), **Karar** (numaralı, uygulanabilir; geri dönüş yolu varsa yaz),
   **Sonuç ve sınırlar** (bedel, risk, ne olursa yeniden açılır). Bilmediğin gerekçeyi uydurma, kullanıcıya sor.
3. Önceki bir ADR'yi değiştiriyorsa ikisini birbirine bağla; eskisinin üst satırına "ADR-NNN ile değiştirildi" yaz.
4. Kararın etkilediği `docs/durum/` notunu ve gerekirse `01-mimari.md`'yi güncelle. Uygulama işi varsa issue öner.

---

## Notlar için genel kurallar
- Her notta frontmatter (`tur`, `guncelleme`, `ozet`) ve başlığın altında tek `> Son güncelleme:` satırı olur.
  `ozet` notun cevapladığı soruyu tek cümleyle söyler.
- Notlar tarihçe tutmaz; eski hâl silinir, tarihçe git'te. Ölçülmemişi ölçülmüş gibi yazma.
- Sık okunan bir not çok büyürse (≈25 KB) böl.
