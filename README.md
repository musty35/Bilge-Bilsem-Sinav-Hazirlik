# 🧭 Bilge — Ücretsiz BİLSEM 3. Sınıf Android & Tablet Sınav Hazırlık Uygulaması

[![Lisans: GPL v3](https://img.shields.io/badge/Lisans-GNU%20GPLv3-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20APK%20%7C%20Tablet%20%7C%20Web-brightgreen.svg)](https://github.com/musty35/Bilge-Bilsem-Sinav-Hazirlik/releases)
[![Soru Motoru](https://img.shields.io/badge/Soru%20Motoru-15%20Prosed%C3%BCrel%20SVG-indigo.svg)](#1-sıkılaştırılmış-15-prosedürel-svg-soru-motoru--yakın-çeldirici-mimarisi)
[![Kalite Testi](https://img.shields.io/badge/Vitest-3.600%20Soru%20Do%C4%9Fruland%C4%B1-success.svg)](#2-otomatik-kalite-ve-sızıntı-testleri-vitest)

> **🌐 Hemen Tabletten / Tarayıcıdan Ücretsiz Başla:** [https://musty35.github.io/Bilge-Bilsem-Sinav-Hazirlik/](https://musty35.github.io/Bilge-Bilsem-Sinav-Hazirlik/)  
> **📱 Android Tablet & Telefon APK İndir (%100 Çevrimdışı):** [Son Sürüm APK İndirme Sayfası (Releases)](https://github.com/musty35/Bilge-Bilsem-Sinav-Hazirlik/releases/latest)

**Bilge**, MEB **BİLSEM 3. sınıf genel zihinsel yetenek ön değerlendirme sınavına** hazırlanan tüm çocuklar için **fırsat eşitliği** sağlamak amacıyla **%100 sıfırdan ve telifsiz** olarak geliştirilmiş; **tamamen ücretsiz, reklamsız, çevrimdışı, açık kaynak (GNU GPLv3)** **Android tablet/telefon (APK)** ve **web** sınav hazırlık uygulamasıdır.

---

## 🎯 Neden Bu Projeyi Geliştirdik?

Piyasada BİLSEM sınav hazırlığına yönelik pek çok ücretli, abonelik kilitli veya temel birkaç test dışını Pro paket arkasına saklayan uygulama bulunuyor; buna karşın çocukların hiçbir maddi engel olmadan yararlanabileceği, **tamamen ücretsiz ve Android tabletlerde ticari Pro yazılımlarla yarışacak kalitede** kapsamlı bir açık kaynak çözüm yoktu.

Bu proje:
- **Fırsat eşitliği** ilkesiyle, sınava sayılı günler kala veya yıl boyu her çocuğun eşit imkânlarla hazırlanabilmesi,
- Hiçbir ücretli/özel kaynaktan kopya, görsel veya PDF kullanılmadan **%100 sıfırdan, özgün ve prosedürel** olarak inşa edilmesi,
- **Google Gemini** desteğiyle modern mimari, sıkılaştırılmış soru motorları ve öğretmen/veli geri bildirimlerine dayalı sıfır dikkat dağıtıcılı sınav deneyimiyle **ücretli Pro yazılımlarla yarışır düzeye** getirilmesi

amacıyla geliştirildi ve **GNU GPLv3** lisansı altında tüm ailelerin, öğretmenlerin ve öğrencilerin kullanımına açıldı.

---

## 📱 Android Tablete / Telefona Kurulum (30 Saniye, İnternetsiz)

1. **[Releases (Sürümler)](https://github.com/musty35/Bilge-Bilsem-Sinav-Hazirlik/releases/latest)** sayfasından **`Bilge-v1.0.apk`** dosyasını indirin.
2. Dosyaya dokunun; Android güvenlik uyarısı verirse **"Bu kaynaktan uygulamalara izin ver"** seçeneğini açıp **Yükle** deyin.
3. Uygulama açıldığında çocuğunuzun adını yazın — üst başlık otomatik olarak **`Bilge {Ad}`** şeklinde kişiselleşir.
4. **Üyelik, e-posta, kredi kartı veya internet gerekmez.** Veriler cihazda güvenle saklanır.
5. **Veli Paneli varsayılan PIN:** `1234` *(panel içinden değiştirilebilir)*.

*(APK kurmak istemeyenler için aynı uygulama [canlı web bağlantısı](https://musty35.github.io/Bilge-Bilsem-Sinav-Hazirlik/) üzerinden iPad, Android tablet veya bilgisayarda doğrudan açılır ve tarayıcıdan "Ana Ekrana Ekle" ile tam ekran uygulama gibi kullanılabilir.)*

---

## 🚀 Öne Çıkan Özellikler ve Geliştirmeler

### 1. Sıkılaştırılmış 15 Prosedürel SVG Soru Motoru & "Yakın Çeldirici" Mimarisi
Basit veya emoji tabanlı soru havuzlarının aksine, tüm sorular **%100 deklaratif vektör (SVG)** olarak anlık üretilir ve **"sistemin açığını bulup eleme"** sorununu önleyen **yakın çeldirici (near-miss distractor)** kurallarıyla çalışır:
- **Yarım Kural Tuzakları:** Görsel analoji veya matriste kural *"şekil + renk değişimi"* ise alakasız şekiller konmaz; yalnızca şekli veya yalnızca rengi değiştiren yakın tuzak şıklar üretilir.
- **Aynı Dünyadan Kavramsal Çeldiriciler:** *"Tavuk → Yumurta | Koyun → ?"* sorusunda alakasız nesneler yerine aynı dünyadan (*Ot, İnek, Ahır, Süt*) yakın seçenekler sunulur; çocuk gerçek mantıksal ilişkiyi kurmak zorunda kalır.
- **Tekrar Döngüsünü Önleme:** Geniş parametrik soru uzayı ve oturum içi imza belleği (*signature deduplication*) sayesinde sorular kısa sürede döngüye girmez.

**Kapsanan 15 Gerçek BİLSEM 3. Sınıf Genel Zihinsel Yetenek Kategorisi:**
1. **3×3 Matris Tamamlama** (çift kural + 3×3 ızgara birleştirme / XOR)
2. **Görsel Analoji (Benzeşim)** (şekil, renk, döndürme, dolgu, iç-dış takas)
3. **Kavramsal İlişki (Semantik Analoji)** (özel vektör ikonlarla 16+ ilişki ailesi)
4. **Şekil & Kural Örüntüsü** (çift değişkenli görsel diziler + artan fark/dönüşümlü sayı dizileri)
5. **3B İzometrik Küp Sayma** (gizli boşluksuz monoton 3B bloklar)
6. **3B Küp Üstten Görünüm (Projeksiyon)**
7. **3B Küp Açınım & Karşı Yüz Bulma** (gerçek küp topolojileri)
8. **Ayna & Su Yansıması (Simetri)** (180° döndürme tuzaklı)
9. **Kağıt Katlama & Delik Açma** (matematiksel açılım + öteleme tuzağı)
10. **Eksik Parça / Mozaik Desen Tamamlama**
11. **Çok Parçalı Gölge & Silüet Eşleştirme**
12. **Parça-Bütün & Poliomino Birleştirme**
13. **Şifreleme & Kodlama** (tek çözümlü, belirsiz ipucu korumalı)
14. **Terazi Denge & Figürsel Eşitlik (Denklemler)**
15. **3×3 Süreli Görsel Hafıza**

### 2. Otomatik Kalite ve Sızıntı Testleri (`Vitest`)
- `npm test` komutuyla **15 motor × 3 zorluk × 4/5 şık × 40 tohum = 3.600 soru** saniyeler içinde otomatik olarak doğrulanır:
  - Kesin tek doğru cevap,
  - `0` kopya şık,
  - Dengeli doğru cevap konum dağılımı (şık pozisyonu sızıntısı yok),
  - Her soruda en az 2 adımlı Türkçe çözüm açıklaması.

### 3. Öğretmen Onaylı "İki Dünya" Arayüzü ve İki Çalışma Şablonu
- **Dinamik `Bilge {Ad}` Başlığı:** Hangi öğrenci profili açılırsa üst başlık ve karşılama otomatik olarak **`Bilge {Ad}`** şeklinde kişiselleşir.
- **Ana Ekranda İki Çalışma Şablonu:**
  - **⚡ Vakit Kaybetmeden Odaklı Çalış:** Basitten zora **Elo / IRT adaptif** sistem + 15 kategorinin tamamına **kilitsiz** anında erişim + her konu için *"Nasıl Çözülür?"* rehberi.
  - **🧭 Günlük Görevler & Ödül Alanı:** Sınava geri sayım, günlük dengeli görevler, ünvan sistemi ve **velinin kendi belirlediği Somut Aile Ödül Kuponları** (*Evde Sinema Kuşağı, Sevdiğin Tatlı, Hafta Sonu Etkinliği* vb.).
- **Tertemiz, Sıfır Dikkat Dağıtıcılı Soru & Sınav Ekranı:** Hangi şablondan girilirse girilsin soru açıldığında hareketli maskot, ses efekti, konfeti veya sayfa kaydırması **yoktur**. Kutlama yalnızca oturum sonunda gösterilir.
- **Gerçekçi MEB 3. Sınıf Tablet Deneme Sınavı:** 30 / 50 / 70 soru seçmeli, 4 veya 5 şıklı, soru başı `40/45/50/60 sn` süreli gerçek prova.

### 4. Gelişmiş PIN Korumalı Veli Paneli
- **Süre & Davranış Analitiği:** Toplam çalışma dakikası, 15 kategori bazında doğruluk % ve **ortalama soru süresi (sn)**, **⚡ Aceleci Yanlış (`<8 sn`)** ve **🐢 Takılma / Zorlanma (`>35 sn`)** teşhisi.
- **📌 Veliyle Bak & Yanlış Defteri:** Çocuğun takıldığı veya işaretlediği soruların birebir SVG görseli, harcadığı saniye ve adım adım çözümü.
- **🎁 Somut Ödül Kuponları Yönetimi:** Velinin çocuğuna özel gerçek ödüller ekleyip yönetebilmesi.
- **🖨️ A4 Yazdırılabilir Test Çıktısı:** Tek tıkla 16 soruluk, cevap anahtarlı A4 çalışma kağıdı.
- **Çoklu Çocuk Profili & JSON Yedekleme:** Tamamen cihaz içi (`localStorage`), sunucu/üyelik/internet gerektirmeden çalışır.

---

## 🗺️ Yol Haritası (Gelecek Çalışmalar)

- [ ] **1. ve 2. Sınıf BİLSEM Genel Zihinsel Yetenek** seviyelerinin ve yaşa uygun soru kurallarının eklenmesi
- [ ] Yeni soru tipleri ve daha da genişletilmiş görsel/kavramsal çeldirici havuzları
- [ ] İlkokul normal okul derslerine yönelik destekleyici pratik modülleri
- [ ] Veli, öğretmen ve öğrenci geri bildirimlerine göre arayüz ve zorluk iyileştirmeleri

---

## 💬 Hata Bildirimi, Öneri ve Katkı Panosu

Uygulamayı kullanırken karşılaştığınız hataları, soru motoru fikirlerini, yeni özellik isteklerini veya pedagojik önerilerinizi doğrudan GitHub'daki **[Issues (Sorun & Öneri Panosu)](https://github.com/musty35/Bilge-Bilsem-Sinav-Hazirlik/issues)** bölümünden yazabilirsiniz!

- 🐛 **Hata / Bug bildirimi:** Yanlış üretilmiş bir soru, görsel taşması veya ekran hatası görürseniz ekran görüntüsüyle paylaşabilirsiniz.
- 💡 **Ek özellik & geliştirme önerisi:** Yeni soru tipleri, veli raporu fikirleri veya sınıf düzeyi taleplerinizi iletebilirsiniz.
- 🤝 **Geliştiriciler için:** **Pull Request** göndererek projenin büyümesine katkıda bulunabilirsiniz.

---

## 🛠️ Kurulum ve Derleme (Geliştiriciler İçin)

**Gereksinimler:** Node.js 20+ (Android APK derlemek için ek olarak Android Studio / JDK + Android SDK)

```bash
git clone https://github.com/musty35/Bilge-Bilsem-Sinav-Hazirlik.git
cd Bilge-Bilsem-Sinav-Hazirlik
npm install
npm test        # 3.600 soru üzerinden Vitest kalite & sızıntı doğrulaması
npm run dev     # Yerel geliştirme sunucusu (http://localhost:8020)
npm run build   # Üretim web derlemesi (dist/)
```

### 📱 Android APK Derleme (Capacitor 9)

```bash
npm run cap:sync
cd android
./gradlew assembleDebug   # Windows: .\gradlew.bat assembleDebug
```

Üretilen APK dosyası `android/app/build/outputs/apk/debug/app-debug.apk` konumunda oluşur; internetsiz ve ücretsiz olarak doğrudan Android tabletlere kurulabilir.

---

## 📄 Lisans

Bu proje **GNU General Public License v3.0 (GPLv3)** ile lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakınız.

---

## 🌍 English Summary

**Bilge** is a 100% free, ad-free, offline-first, open-source (**GNU GPLv3**) **Android APK, tablet, and web** cognitive-reasoning exam prep app designed for **Turkey's 3rd-Grade BİLSEM General Mental Ability screening exam** (with 1st & 2nd grade levels planned on the roadmap).

- **15 Procedural SVG Engines** built from scratch with strict **near-miss distractors**, session deduplication, and 3,600-question automated Vitest QA verification (`npm test`).
- **Zero-Distraction Quiz & Exam Mode** paired with dual entry templates (Focused Elo-Adaptive Study + Daily Mission & Parent Reward Coupons).
- **PIN-Protected Parent Analytics** featuring per-category average response time, impulsive-error (`<8s`) and struggle (`>35s`) detection, a visual mistake notebook, A4 printable worksheets, and JSON backup/restore.
- Feedback, bug reports, and feature requests are welcome on the [Issues board](https://github.com/musty35/Bilge-Bilsem-Sinav-Hazirlik/issues).

---

## ⚖️ Yasal Bilgilendirme (Feragatname)

Bu proje tamamen bağımsız, kâr amacı gütmeyen, ücretsiz ve açık kaynaklı (GNU GPLv3) bir eğitim çalışmasıdır. **T.C. Millî Eğitim Bakanlığı (MEB)** veya **Bilim ve Sanat Merkezleri (BİLSEM)** ile doğrudan ya da dolaylı herhangi bir resmî bağı, ortaklığı veya onayı bulunmamaktadır. Uygulamada yer alan tüm sorular resmî sınav sorusu değildir; çocukların görsel, uzamsal ve mantıksal akıl yürütme becerilerini desteklemek amacıyla algoritmik olarak sıfırdan üretilen özgün alıştırmalardır.

*Disclaimer: This project is an independent, non-commercial, free and open-source educational initiative with no direct or indirect affiliation with the Turkish Ministry of National Education (MEB) or BİLSEM.*
