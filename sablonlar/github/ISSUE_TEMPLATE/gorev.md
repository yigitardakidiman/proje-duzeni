---
name: Görev
about: Tek başına doğrulanabilen en küçük iş (tek dal, tek PR)
title: "[Alan] Fiille biten kısa başlık"
labels: []
assignees: []
---

**Sorumlu:** @kişi · **Kontrol noktası:** M? · **Öncelik:** P0 | P1 | P2

### Neden
<Bu iş neden gerekli? Kararın yazılı olduğu not:> `docs/kararlar/ADR-NNN-...md`

### Yapılacaklar
- [ ] <somut, tek oturuşta bitecek adım>
- [ ] <…>
- [ ] İlgili `docs/durum/` notunu güncelle

### Kabul ölçütü
<Tek cümle, doğrulanabilir: "X ekranında Y yapılınca Z görünüyor" / "`npm test` geçiyor ve …">

### Kapsam dışı
<Bu issue'da bilinçli olarak yapılmayacaklar.>

### Önce bitmesi gerekenler
- Yok — **hemen başlanabilir**

### Bunu bekleyenler
- —

### Çalışma
- Dal: `<alan>/<no>-<kisa-ad>` (main'den)
- Her "Yapılacaklar" maddesi ayrı commit; PR squash edilmeden birleştirilir.
- PR açıklamasına `Closes #<no>` yaz.
- Bağımlılık bitmediyse mock ile ilerle, bloklanma.
