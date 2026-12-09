---
tur: cekirdek
guncelleme: YYYY-MM-DD
ozet: "Sistem hangi parçalardan oluşuyor, veri nasıl akıyor, kod kökleri nerede?"
---

# Mimari

> Son güncelleme: **YYYY-MM-DD** — <ne değişti>

## Parçalar
| Parça | Kod kökü | Teknoloji | Durum notu |
|---|---|---|---|
| <Uygulama> | `src/app/` | <React, …> | [[durum/uygulama]] |
| <Backend> | `src/api/` | <FastAPI, …> | [[durum/backend]] |

## Veri akışı
```
<kullanıcı> → <istemci> → <API> → <veritabanı / servis>
```

## Sözleşmeler
<API şeması, veri modeli, ortam değişkenleri nerede duruyor? Bağlantı ver.>

## İlgili kararlar
- [[kararlar/ADR-001-teknoloji-yigini]]
