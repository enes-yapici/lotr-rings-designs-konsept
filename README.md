# The Lord of the Rings: konsept site

Kaydırdıkça ilerleyen 3D bir hikâye: Tek Yüzük başlıktaki O'nun yerine gelir, ardından elf, cüce ve insan yüzükleri kendi dünyalarının önünde belirir. Yüzükler Blender ile modellendi, arka planlar Gemini ile üretildi, sayfa Claude Code ile yazıldı. Öğrenme amaçlı.

**Canlı:** https://enes-yapici.github.io/lotr-rings-designs-konsept/

## Çalıştırma

ES modülleri dosyadan açılamadığı için yerel sunucu gerekir:

    python3 -m http.server 8765 --bind 127.0.0.1

Sonra tarayıcıda `http://127.0.0.1:8765/` açılır.

Three.js ve yazı tipleri internetten yüklenir.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Sayfa; akış ve süreler içindeki `Z` çizelgesinde |
| `sesler.js` | Bölüm sesleri (tarayıcıda üretilir) |
| `yuzukler.js` | Yüzük metinleri ve taş gölgelendiricisi |
| `metal.js` | Metal gölgelendiricisi ve her sahnenin yansıma ortamı |
| `*.glb` / `*.blend` | Yüzük modelleri ve kaynakları |
| `build_*.py` | Yüzükleri kuran Blender betikleri |
| `gercekci.py` | `.blend` dosyasından son `.glb`'yi üretir: kenar yuvarlama, girinti gölgesi, aşınma |
| `katmanlar.js` | Arka plan sahneleri: derinlik katmanları, sis, alev, su |
| `arkaplan/gemini/` | Gemini ile üretilen özgün görseller ve komutları (`KOMUTLAR.md`) |
| `arkaplan/kes.js` | Görsellerin zeminini silip `arkaplan/katman/` altına saydam webp yazar: `node arkaplan/kes.js` |
| `tasarim/` | Tasarım özeti ve kuralları |

Bir yüzüğü yeniden üretmek için iki adım gerekir (`build_*.py` ham modeli yazar, `gercekci.py` son hâline getirir):

    Blender -b --factory-startup -P build_dwarf.py -- 3
    Blender -b --factory-startup -P gercekci.py -- dwarf_3

Tek Yüzük (`kor_halka`) ikinci adıma girmez.
`build_kor_halka.py`, depoda olmayan `fonts/tengwar-annatar-glaemunicode-italic.ttf` dosyasını ister ([Glaemscribe](https://github.com/BenTalagan/glaemscribe) deposunda, `fonts/build/ttfs`).

## Notlar

Resmî olmayan, ticari amacı bulunmayan bir hayran projesidir. Tolkien Estate, Middle-earth Enterprises ve Amazon ile bağlantısı yoktur. Yazıt: Tengwar Annatar (Johan Winge), çeviri Glaemscribe (Benjamin Babut). Yazı tipleri: IM Fell Double Pica SC, Eagle Lake, MedievalSharp, Cinzel, Alegreya, Dancing Script (SIL OFL).
