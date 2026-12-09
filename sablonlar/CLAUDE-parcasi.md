## Bilgi tabanı: `docs/`

Ürün, mimari, kararlar ve güncel durumun **tek doğru kaynağı** `docs/` klasörüdür. Giriş: `docs/00-baslangic.md`.

1. **Önce not, sonra kod.** İşe başlamadan ilgili notu oku (`docs/durum/`, `docs/kararlar/`).
2. **Not ile kod çelişiyorsa önce bunu söyle**, sonra hangisinin doğru olduğunu belirle.
3. **Kod değişen işte** ilgili `docs/durum/<parça>.md` aynı PR'da güncellenir; milestone değiştiyse `docs/02-yol-haritasi.md`.
4. **Yapısal karar** (geri alınırsa birden çok dosyayı, ekranı ya da kişiyi etkileyen) → `docs/kararlar/ADR-NNN-<ad>.md`,
   şablon `ADR-000-sablon.md`. Kullanıcı yeni karar söylediğinde önce `docs/kararlar/kullanici-kararlari.md`'ye numaralı kayıt.
5. Notlar tarihçe tutmaz: eski hâl silinir, tarihçe git'te. Ölçülmemişi ölçülmüş gibi yazma.
6. Salt okuma / soru-cevap turunda nota yazma.

## İş düzeni

- Her iş bir GitHub issue'sudur; sabitlenmiş ana plan issue'su sırayı gösterir.
- **Bir issue = bir dal = bir PR.** Dal adı `<alan>/<issue-no>-<kisa-ad>`, PR açıklamasında `Closes #<no>`.
- `main`'e doğrudan commit yok. Commit mesajı `<alan>: <özet>`.
- Bağımlılığı bitmemiş issue'da bloklanma: issue'nun "Önce bitmesi gerekenler" bölümüne bak, mock ile ilerle.
- Issue büyürse ilk çalışan parça için PR aç, kalanı için yeni issue.
