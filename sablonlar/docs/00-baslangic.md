---
tur: cekirdek
guncelleme: YYYY-MM-DD
ozet: "Proje nedir, şu an neye odaklanıyoruz, yeni gelen nereden başlar?"
---

# {{PROJE}} — Başlangıç

> Son güncelleme: **YYYY-MM-DD** — <ne değişti, tek cümle>

## Ne yapıyoruz?
<Ürünü iki üç cümleyle anlat: kimin hangi sorununu nasıl çözüyor?>

## Şu anki odak
<Bu hafta / bu milestone'da neyi bitirmeye çalışıyoruz?>

## Nereden başlanır?
| Soru | Not |
|---|---|
| Sistem nasıl kurulu? | [[01-mimari]] |
| Sıradaki iş ne? | [[02-yol-haritasi]] |
| X parçası şu an ne halde? | `durum/` altındaki not |
| Bu neden böyle? | `kararlar/ADR-*` |
| Kullanıcı / ekip ne demişti? | [[kararlar/kullanici-kararlari]] |
| Nasıl yapılır? | `rehber/` altındaki not |

## Kurallar (kısa)
1. Bu klasör projenin **tek doğru kaynağıdır**. Kod ile not çelişirse önce bunu söyle, sonra hangisi doğruysa diğerini düzelt.
2. Kod değişen işte ilgili `durum/` notu aynı PR'da güncellenir.
3. Yapısal karar → yeni `kararlar/ADR-NNN`.
4. Notlar tarihçe tutmaz; eski hâl silinir, tarihçe git'te.
