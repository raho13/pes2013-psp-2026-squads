# PES 2013 (PSP) → 2026 yeniləməsi: davam faylı

Son yenilənmə: 2026-12-28. Yeni sessiyada əvvəlcə bu faylı oxu.

## Prioritet (istifadəçinin qərarı, 2026-12-28)

- **Əsas olan: texniki bacarıqlar, boy və çəki.**
- Oyunçuların üz quruluşunun bənzəməsi **vacib deyil**.

Bu qərar aşağıdakı köhnə "üz quruluşu" tələblərini əvəz edir.

## 2026-12-28, axşam: YEKUN ISO yığılıb

- `build/pes2026-final.iso`, SHA-256 `7fd87b9c2432faee4c49e2103fb58e65aded84e8044d0f884ec8a2330d0cfcc7`.
  126 klub, 60 milli komanda, 3904 oyunçu. `tools/verify-iso.mjs`: 9214 yazı, 0 səhv. **Oyunda hələ yoxlanmayıb.**
- Telefondakı yeri: `/sdcard/Psp/PES 2026.iso` (hash ilə yoxla).
- Millilər: `data/nin/N.md` giriş, `data/nations/N.json` nəticə, `tools/validate-nation.mjs N`.
- `tools/kitmap.mjs`: yeni klublar eyni liqada forma rəngi yaxın olan yerə salınır; build və verify bunu işlədir.
- **Loqo və formalar dəyişməyib.** 0TEXT/ETEXT-in açılan teksturalarında ayrıca klub gerbi tapılmadı (`notes/logos/`);
  forma teksturaları qarışdırılmış formatdadır, açılması yarımçıqdır. Yoxlanmamış yol: PPSSPP-də tekstura dump/replace.
- Dəqiq olmayanlar: bəzi çəkilər (klublarda 350, millilərdə 139 təxmini), xeyli oyunçunun güclü ayağı, bəzi milli forma nömrələri və əsas heyətlər.
  Tanzaniya və Mavritaniyanın oyunda kodu yoxdur, yaxın kod qoyulub.
- Növbəti: istifadəçinin oyundakı yoxlaması, sonra loqolar.

### Mənbə və format

- Mənbə: Wikipedia heyətləri, boy və doğum tarixi; çəki agentlərin veb axtarışından, tapılmayanda təxmini (Wikimedia anonim limiti: dəqiqədə 10 sorğu, `tools/wiki.mjs` buna uyğundur).
  EA/sofifa reytinqləri işlədilmir (robots.txt qadağan edir). Bacarıqlar agentlərin PES şkalası ilə qiymətidir, rəsmi deyil.
- `data/slots.txt`: 126 klub sırası → 2026/27 klubu (`new` = köhnə klubun yerinə). `data/in/K.md` giriş, `data/clubs/K.json` nəticə,
  `data/PROMPT.md` agent təlimatı. Yoxlama: `node tools/validate-club.mjs K`. Yığma: `node tools/build.mjs build/ad.iso [--dry]`.
- Ligue 1-də 18 klub var, oyunda 20 yer: Reims və Saint-Étienne doldurucu kimi saxlanıb.
- Tapılan sahələr: **çəki = bayt 89, aşağı 7 bit (kq)**; mövqe = bayt 53, bit 4–7 (0 GK, 3 CB, 4 SB, 5 DMF, 6 WB, 7 CMF, 8 SMF, 9 AMF, 10 WF, 11 SS, 12 CF);
  oynaya bildiyi mövqelər = 54–65-ci baytların 8-ci biti; millət = bayt 112 (siyahı `tools/schema.mjs`); 75 komanda oyunu, 76 texnika.
- Bölmə 3 və 4 düzülüş yox, **forma nömrəsi − 1**-dir (ff = boş). Heyətin ilk 11-i əsas heyətdir.
- Klub adları: `OVER.cpk` #4–#18 (8, 10, 14 istisna), CRILAYLA; sıxıcı `tools/layla.mjs`.

## Məqsəd

İstifadəçi telefonunda PPSSPP ilə PES 2013 oynayır. Öz oyununun nüsxəsi 2026-ya uyğunlaşdırılır:
qrafika və oynanış eyni qalır, dəyişənlər bunlardır:

- komandalar və heyətlər (transferlər)
- oyunçu adları
- oyunçuların **bacarıqları**
- oyunçuların **boyu və çəkisi**
- ~~üz quruluşu~~ (artıq vacib deyil, "Prioritet" bölməsinə bax)

## İstifadəçinin dedikləri

- Cavablar və suallar Azərbaycan dilində olsun.
- İş kompüterdəki nüsxə üzərində getsin.
- "Əvvəlcə lazım olan hissələri oxu, hələ heç nə dəyişdirmə."
- Yalnız adlar yox, üz quruluşu və bacarıqlar da 2026-ya uyğun dəyişsin. (Üz hissəsi sonra ləğv olunub.)
- "2026 ROM lazımdır" deyib, sonra 2-ci yolu seçib: öz ISO-sunu yeniləmək.

## Hazırkı vəziyyət

- Orijinal ISO (kompüterdə və telefonda) dəyişdirilməyib.
- İstifadəçi razılıq verdi. Sınaq nüsxəsi yığıldı: `build\pes2026-test-yamal.iso`, Tello (3459) → Lamine Yamal,
  həm `#46`, həm `#47`. SHA-256: `9def16c98172c3a147cb44a0718d57fbb5dd45812f3151f3b7f5d13e88dafecf`.
- Telefondakı yeri: `/sdcard/Psp/PES 2026 TEST Yamal.iso` (köçürmənin nəticəsini hash ilə yoxla).
- İstifadəçi v1-i oyunda yoxladı: oyun açılır, **bacarıqlar qaydasındadır, görünüş heç oxşamır**.
- v2 yığıldı: `build\pes2026-test-yamal-v2.iso`, Yamala xüsusi üz 1757 (Varane) verildi. SHA-256:
  `10fbb22578164e7118a9a511db80817058d6218b0522fd0f012fa37cfeecae85`. Telefonda:
  `/sdcard/Psp/PES 2026 TEST Yamal v2.iso` (hash ilə yoxla).
- v2-nin ekran şəkli: ad, boy (180), yaş (19) və görünən bacarıqlar düzgündür. İki səhv var: oyunçu **keçəldir**
  (bayt 102, bit 1 yazılmayıb) və ayaq **R** göstərir (87 yox, bayt 52, bit 0 lazım imiş).
- İstifadəçi "dayan" dedi: v3 **yığılmayıb**. `tools/build-test.mjs` hələ v2 vəziyyətindədir, bu iki düzəliş orada yoxdur.
- `tools/render-face.mjs` yarımçıqdır (teksturaları düzgün göstərmir); üz vacib olmadığı üçün davam etdirmək lazım deyil.

## Qovluq

`C:\Users\Rahib\Desktop\PES-2026` (əvvəl `Desktop\Projects\pes-2026-mod` idi)

| Yol | Nədir |
|---|---|
| `original\pes2013.iso` | Telefondan köçürülmüş orijinal. Dəyişdirilmir |
| `original\SAVEDATA` | Telefondakı save-lər. FIFA 14-ündür, PES-ə aid deyil |
| `tools\` | Node skriptləri. Bu qovluğun kökündən işlədilir: `node tools/<ad>.mjs` |
| `work\` | Açılmış baza bölmələri: `<fayl>_<bölmə>.bin` |
| `notes\` | Skriptlərin çıxışları |
| `build\` | Sınaq ISO-ları |

ISO SHA-256: `7c5ff6ecd638b0840d5f3d132725b280cd859e347b7368acd78bc0d44111868b`, ölçü 1221951488 bayt.

Mühit: Python yoxdur, Node var. ADB: `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`.
Telefon: Redmi Note 14, oyun `/sdcard/Psp/` içindədir.

## Fayl formatı

ISO: `TITLE = PES 2013`, `DISC_ID = ULES01575`.

| Arxiv | LBA | İçində |
|---|---|---|
| `USRDIR/0TEXT.cpk` | 129328 | 9802 fayl; əsas baza `#46` və `#47` |
| `USRDIR/OVER.cpk` | 56560 | 69 fayl (CRILAYLA ilə sıxılıb); `#4`–`#18` arasında komanda adları |
| `USRDIR/ETEXT.cpk` | 282720 | 600 fayl; axtarılan adlar tapılmadı |

`tools/cpk.mjs`: `openCpk(iso, lba)` → `files`, `raw(f)`, `get(f)`.

`#46` və `#47`-nin quruluşu: 0x20-də bölmə sayı (7), 0x24-də cədvəlin yeri (8), 0x28-dən bölmə
ünvanları. Bu ünvanlar 0x20-dən hesablanır. Hər bölmə: 32 baytlıq başlıq (+4 sıxılmış ölçü, +8 açıq
ölçü), sonra zlib.

| Bölmə | Ölçü | Məzmun |
|---|---|---|
| 0 | 612684 | Oyunçular: 4941 × 124 bayt |
| 1 | 3450 | Milli komandalar: 75 × 23, u16 oyunçu indeksi |
| 2 | 8896 | Klublar: 139 × 32, u16 oyunçu indeksi, 0 = boş |
| 3 | 1725 | 75 × 23 bayt, güman ki, milli komandaların düzülüşü |
| 4 | 4448 | 139 × 32 bayt, güman ki, klubların düzülüşü (ff = boş) |
| 5 | 64 | Sıfırlar |
| 6 | 19760 | 4940 × u32, mənası bilinmir |

Heyətlər oyunçunun ID-sini yox, bazadakı **sıra nömrəsini (indeksini)** saxlayır.

`#46` və `#47` oxşardır, amma oyunçu bölməsində 65871 bayt fərqlidir. Səbəbi və oyunun hansını
işlətdiyi bilinmir.

`#48`/`#49` (943 oyunçu, 38 × 32 heyət) və `#50`/`#51` (825 oyunçu, 40 × 23 heyət) əlavə bazalardır.
İndeksləri 0xA000 və 0x5000-dən başlayır.

`#520`–`#531` ayrıca ad cədvəlləridir (2108 ad, 56 baytlıq yazılar). Güman ki, şərhçi adlarıdır.

## Oyunçu yazısı (124 bayt)

| Yer | Məna | Əminlik |
|---|---|---|
| 0–31 | UTF-16 yapon adı | yüksək |
| 32–47 | Latın adı, 16 bayt (15 simvol + 0) | yüksək |
| 48–51 | Oyunçu ID-si; aşağı 16 bit 65535 = ID-siz | yüksək |
| 54 | Hücum | yüksək |
| 55 | Müdafiə | yüksək |
| 56 | Balans | orta |
| 57 | Dözümlülük | yüksək |
| 58 / 59 | Maksimal sürət / sürətlənmə | yüksək |
| 60 / 61 | Reaksiya / çeviklik | yüksək |
| 62 / 63 | Dribling dəqiqliyi / sürəti | yüksək |
| 64 / 65 | Qısa ötürmə dəqiqliyi / sürəti | yüksək |
| 66 / 67 | Uzun ötürmə dəqiqliyi / sürəti | yüksək |
| 68 / 69 / 70 | Zərbə dəqiqliyi / gücü / texnikası | yüksək |
| 71 / 72 | Cərimə zərbəsi / fırlatma | yüksək |
| 73 / 74 | Baş zərbəsi / tullanma | yüksək |
| 75 / 76 | Texnika və komanda oyunu, hansının hansı olduğu dəqiq deyil | aşağı |
| 77 / 78 | Aqressivlik / mentalitet | orta |
| 79 | Qapıçılıq | yüksək |
| 52, bit 0 | 1 = sol ayaq | yüksək (statistik; oyunda yoxlanmayıb) |
| 87, bit 0 | Mənası dəqiq deyil; solaxay meydan oyunçularında da 1-dir. Təkbaşına ayağı dəyişmir (v2-də yoxlanıb) | orta |
| 102, bit 1 | 1 = xüsusi saç; xüsusi üzlə birlikdə yazılmalıdır | yüksək (statistik; oyunda yoxlanmayıb) |
| 113, bit 1–5 | Yaş = dəyər + 15 | yüksək (6 oyunçu ilə yoxlanıb) |
| 115, aşağı 3 bit | Dəri rəngi: 0 açıq; 2, 3, 5 daha tünd | yüksək (statistik, oyunda yoxlanmayıb) |
| 99, bit 6 | 1 = xüsusi üz var (adi oyunçuda 99–101 = `00 0f 00`) | yüksək (statistik) |
| 100 bit 4-dən 11 bit | Xüsusi üz nömrəsi N: üz `#1560+N`, saç `#4027+N` (`0TEXT.cpk`) | yüksək (teksturalarla yoxlanıb) |
| 112 | Millət (1a İspaniya, 2d Braziliya, 2c Argentina, 06 İngiltərə, 08 Fransa) | orta |
| 88, aşağı 6 bit | Boy = dəyər + 148 sm | yüksək (6 oyunçu ilə yoxlanıb) |

Bacarıqlar baytın aşağı 7 bitindədir. 8-ci bit ayrıca işarədir (güman ki, mövqe və ya xüsusi
bacarıq kartı); yazanda saxlanmalıdır.

Çəki, mövqe və forma nömrəsi tapılıb (yuxarıdakı bölməyə bax).

Üz və görünüş: 94–123 aralığındakı baytların bir hissəsi güman ki, buna aiddir (üz, saç).
Bu yalnız təxmindir, oyunda sınaqla ayrılmalıdır. Məşhur oyunçuların ayrıca 3D üz modeli ola bilər və
oyunçu ID-sinə yox, 100–101-dəki nömrəyə bağlıdır. `tools/faces.mjs` teksturaları açır (üz: DXT1 128×128, saç: 8 bit palitra).

## Barcelona nümunəsi (klub sırası 80)

Messi indeks 1021 (ID 1007), Iniesta 608, Xavi 606, Piqué 600, Puyol 3458, **Tello 3459**, Villa 3466.
Oxunan heyət 2012/13 heyəti ilə uyğun gəlir.

## Növbəti addımlar

1. ~~Sınaq üçün razılıq~~ alınıb.
2. ~~Sınaq ISO-su~~ yığılıb. Yamalda saç, üz forması, mövqe və forma nömrəsi hələ Tello-nundur, ID də (5009) saxlanıb.
3. ~~Telefona yeni adla köçür~~ (yuxarıdakı vəziyyətə bax).
4. ~~İstifadəçi v1 və v2-ni oyunda yoxladı~~ (nəticə yuxarıda).
5. Bazada **çəkinin** yerini tap (məlum oyunçularla tutuşdur), sonra ayaq düzəlişi ilə birlikdə sınaqdan keçir.
6. 2026 heyətlərini internetdən topla, bacarıqları PES şkalası ilə təyin et (rəsmi 2026 dəyərləri yoxdur).
7. Klubları skriptlə kütləvi yenilə, sonra komanda adları, formalar və loqolar (PPSSPP "Replace textures").

Hansı klublardan başlanacağını istifadəçi hələ deməyib.

## ISO yığanda diqqət

- `tools/build-test.mjs` düzəldilib: sıxılmış ölçü 0x54-də, açıq ölçü 0x58-dədir. Nəticəni bütün ISO üzrə müqayisə edir.
- Yeni zlib axını köhnəsindən böyük olmasa, faylı yerində yazmaq olar və ISO-nun quruluşu dəyişmir.
  Yamal sınağında: `#46` 340431 / 341276, `#47` 339729 / 341171 bayt.
- Çoxlu dəyişiklikdən sonra axın sığmaya bilər; onda bölmə ünvanlarını və CPK-nı yenidən qurmaq lazımdır.
- Dəyişdirilmiş ISO oyunda açılır (v1 ilə istifadəçi yoxlayıb).

## Məhdudiyyətlər

- Mod şəxsi istifadə üçündür, hazır ISO yayılmır.
- Fotoya bənzər dəqiq üz vəd edilməyib; hədəf oyunun öz üz parametrləri ilə oxşatmaqdır.
- Şərhçi yeni oyunçuların adını demir, çünki səs yazısı yoxdur.
- Bu iş `ndis-ui` layihəsinə aid deyil, orada heç nə yaradılmır.
