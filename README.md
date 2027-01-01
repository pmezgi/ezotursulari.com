# Ezo Turşuları

[ezotursulari.com](https://ezotursulari.com) web sitesi. Sunucusu, veritabanı ve aylık ücreti yoktur: GitHub'da durur, GitHub Pages'te yayınlanır. Siparişler WhatsApp'tan gelir.

- [Günlük kullanım](#günlük-kullanım): fiyat, ürün, fotoğraf, yazı değiştirme
- [İlk kurulum](#ilk-kurulum): bir kez yapılır
- [Sorun çıkarsa](#sorun-çıkarsa)
- [Geliştirici notları](#geliştirici-notları)

## Günlük kullanım

1. **ezotursulari.com/admin** adresini açın ve giriş yapın.
2. Soldan ne değiştireceğinizi seçin:

   | Bölüm                | Neler var                                                                                 |
   | -------------------- | ----------------------------------------------------------------------------------------- |
   | Ürünler              | Fiyat, stok, fotoğraf, açıklama, yeni ürün                                                |
   | Ana sayfa ve ayarlar | Ana sayfa yazıları, sık sorulan sorular, üstteki duyuru, WhatsApp numarası, kargo notları |
   | Kategoriler          | Klasik, Acılı, Fermente…                                                                  |
   | Koleksiyonlar        | Ürün seçkileri                                                                            |
   | Sayfalar             | Hakkımızda, İletişim, Kargo & İade, sözleşmeler                                           |

3. Değişikliği yapıp **Kaydet**'e basın. Site birkaç dakika içinde kendiliğinden güncellenir.

**Sık yapılanlar**

- **Ürün tükendi:** Ürünler → ürün → Boyut ve fiyatlar → seçeneği açın → _Stokta var_'ı kapatın.
- **Ürünü geçici kaldırma:** Ürünler → ürün → _Sitede göster_'i kapatın. Silmenize gerek yok.
- **Yeni ürün:** Ürünler → Yeni. Kategori, en az bir fotoğraf ve en az bir fiyat zorunlu.
- **Fotoğraf:** Telefondan çektiğiniz fotoğrafı JPG olarak yükleyin; site onu kendisi küçültür. Dikey (3:4) fotoğraflar en iyi görünür.

Yanlış bir şey yaparsanız korkmayın: her kayıt GitHub'da saklanır, eski haline dönülebilir. İçerikte hata varsa (ör. fiyatı boş ürün) yeni hali yayınlanmaz, **site son çalışan haliyle açık kalır**.

## İlk kurulum

### 1. Kodu GitHub'a koyun

github.com'da **Public** ve boş bir depo açın (README eklemeden), sonra bu klasörde:

```bash
git init -b main
git add .
git commit -m "İlk sürüm"
git remote add origin https://github.com/KULLANICI/DEPO.git
git push -u origin main
```

Dosyaları GitHub'ın web sayfasından sürükleyerek yüklemeyin: gizli `.github` klasörü atlanabilir ve site yayınlanmaz. Komut satırı yerine [GitHub Desktop](https://desktop.github.com) da kullanabilirsiniz.

### 2. Yayını açın

Depoda **Settings → Pages → Build and deployment → Source: GitHub Actions** seçin. Ardından **Actions → Site → Run workflow** ile ilk yayını başlatın (ilk push'taki çalışma, Pages henüz kapalı olduğu için kırmızı görünebilir; normaldir).

Bitince site `https://KULLANICI.github.io/DEPO/` adresinde açılır. Alan adını bağlamadan önce burada gezip kontrol edin.

### 3. Alan adını bağlayın

> Bu adım canlı siteyi eskisinden yenisine geçirir. E-postanın bozulmaması için **MX ve TXT kayıtlarına dokunmayın.**

1. Depoda **Settings → Pages → Custom domain** alanına `ezotursulari.com` yazıp kaydedin.
2. Alan adının DNS ayarlarında (şu an Cloudflare'de) eski siteyi gösteren `@` ve `www` kayıtlarını bunlarla değiştirin:

   | Tür   | Ad  | Değer               |
   | ----- | --- | ------------------- |
   | A     | @   | 185.199.108.153     |
   | A     | @   | 185.199.109.153     |
   | A     | @   | 185.199.110.153     |
   | A     | @   | 185.199.111.153     |
   | CNAME | www | KULLANICI.github.io |

   Cloudflare'de bu kayıtların bulutu **gri (DNS only)** olmalı; turuncuyken GitHub güvenlik sertifikasını alamaz.
3. **Actions → Site → Run workflow** ile siteyi yeniden yayınlayın. Bu şart: adres değişince bağlantıların yeniden üretilmesi gerekir.
4. Settings → Pages'te sertifika hazır olunca (en fazla 24 saat) **Enforce HTTPS**'i işaretleyin.

Yeni site sorunsuz çalıştığını gördükten sonra eski sunucuyu kapatabilirsiniz. Önce eski sipariş ve müşteri kayıtlarının yedeğini alın; bu depoda yoklar.

### 4. Yönetim paneline giriş

Panele GitHub anahtarıyla (token) girilir:

1. [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new) adresini açın.
2. **Repository access → Only select repositories** ile yalnızca bu depoyu seçin.
3. **Permissions → Repository permissions → Contents: Read and write** verin.
4. Anahtarı oluşturup kopyalayın, `/admin` sayfasında **Erişim Token'ı Kullanarak Giriş Yap** düğmesiyle yapıştırın.

Tarayıcı anahtarı hatırlar. Anahtar parola gibidir: kimseyle paylaşmayın, ortak bilgisayarda kullanmayın. Süresi dolunca aynı adımlarla yenisini alın.

### 5. Google

[Google Search Console](https://search.google.com/search-console)'da siteyi ekleyip `https://ezotursulari.com/sitemap.xml` adresini gönderin. Sayfa adresleri eski siteyle aynı olduğu için sıralamanız korunur.

## Sorun çıkarsa

**Değişikliğim sitede görünmüyor.** Depoda **Actions** sekmesine bakın:

- Sarı: hâlâ hazırlanıyor, bekleyin.
- Yeşil: yayında; sayfayı yenileyin.
- Kırmızı: tıklayın. Hata Türkçe yazar, örneğin:
  `content/products/havuc.json: 1 L / Plastik fiyatı sıfırdan büyük bir sayı olmalı`. Panelden düzeltip kaydedin.

**Eski haline döndürmek istiyorum.** Depoda **Commits** sayfasında ilgili değişikliği açın; içinden eski değeri görüp panelden geri yazabilirsiniz.

**Kendim yapamadım.** Depoyu [Claude Code](https://claude.com/claude-code) ile açıp ne istediğinizi Türkçe yazabilirsiniz; `CLAUDE.md` ona projeyi anlatır.

## Geliştirici notları

Node 24+ gerekir.

```bash
npm install
npm run dev        # geliştirme sunucusu
npm run build      # dist/ üretir, kırık bağlantıları denetler
npm run preview    # dist/'i GitHub Pages gibi sunar
npm run lint       # Biome (düzeltmek için: npm run format)
npm run typecheck  # TypeScript 7
npm test
```

TypeScript 7, [Vite+](https://viteplus.dev), React 19, Tailwind CSS 4 ve Biome kullanır. Tüm sayfalar build sırasında HTML'e çevrilir; tarayıcıda yalnızca sepet, arama ve filtreler çalışır. Mimari için [CLAUDE.md](CLAUDE.md).

Yazı, fotoğraf ve logoların tüm hakları Ezo Turşuları'na aittir.
