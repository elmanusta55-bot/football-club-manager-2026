# FOOTBALL CLUB MANAGER 2026 (FCM 26)

## V2.0
V2.0 yerli futbol menecment mühərrikini təkmilləşdirir: vahid taktika ID-ləri, mövqelərə görə oyun gücü, canlı 90 dəqiqəlik hadisələr, mövsüm arxivi, daha təhlükəsiz save migrasiyası və təkrar kubok/mövsüm mükafatı qarşısının alınması.

Matç günü ekranında canlı dəqiqə, hesab, hadisələr və oyun statistikası görünür. Dashboard-da hər mövsüm yenilənən xallar, qələbələr və akademiya məqsədləri, tamamlananda avtomatik maliyyə mükafatı var.

Azərbaycan dilində işləyən, mobil və masaüstü brauzerlər üçün PWA futbol menecment simulyasiya oyunu. Layihə backend, API açarı və pul xərcləri tələb etmir.

## Əsas sistemlər
- 180 orijinal virtual futbolçu və 24 oyunçu heyəti
- Klub yaradılması, 10-klub Azərbaycan liqası və mövsüm nəticələri
- 7 formasiyalı heyət və taktikası
- Transfer danışıqları, maaş və transfer büdcəsi
- Ani və canlı mətnli matç simulyasiya mühərriki
- Kubok pley-off mərhələləri
- Məşq, gənclər akademiyası, stadion, infrastrukur və maliyyə
- LocalStorage avtomatik saxlama, manual saxlama, JSON ixrac/idxal
- Azərbaycan, ingilis və türk dil parametri
- Offline PWA cache

## Lokal işlətmə
```bash
cd football-club-manager-2026
python3 -m http.server 4173
```
Brauzerdə `http://localhost:4173` ünvanını açın.

## GitHub Pages
1. Repozitoriya **Settings > Pages** bölməsinə keçin.
2. **Source** olaraq `Deploy from a branch` seçin.
3. Branch: `main`, folder: `/ (root)` və **Save** düyməsini basın.
4. Bir neçə dəqiqədən sonra oyun GitHub Pages URL-də açıqlanacaq.
5. Nisbi yollar səbəbindən oyun repozitoriya alt qovluğunda da işləyir.

## Android / Capacitor
Node.js 20+ və Android Studio qurun:
```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "FCM 26" "com.fcm26.footballmanager" --web-dir .
npx cap add android
npx cap sync android
npx cap open android
```
AdMob yalnız Android-də və təsdiqlənmiş hesab/ID ilə ayrıca `@capacitor-community/admob` plaqini ilə aktivləşdirilməlidir. Web versiyasında real reklam yüklənmir.

## Məhdudiyyətlər
- Nəticələr və matç hadisələri yerli təsadüfi simulyasiya ilə işləyir.
- Futbolçu məlumatları orijinal və uydurmadır.
- Rəsmi klub loqoları və xüsusi traderemark istifadə edilmir.
- Tam real-zamanlı mobil hesab/köpükləmə sistemi yoxdur; ilkin versiya LocalStorage istifadə edir.
