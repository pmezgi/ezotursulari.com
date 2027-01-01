# Ezo Turşuları

Turşu satan küçük bir işletmenin statik sitesi. GitHub Pages'te yayınlanır; backend, veritabanı, üyelik ve ödeme yoktur. Sepet `localStorage`'da durur ve sipariş `wa.me` bağlantısıyla WhatsApp'a aktarılır.

Site sahibi teknik değildir ve içeriği `/admin` panelinden (Sveltia CMS) yönetir. Onunla Türkçe ve jargonsuz konuş. Arayüz metinleri ve içerik hataları da Türkçedir.

## Komutlar

- `npm run dev`, `npm run build`, `npm run preview`
- Bitirmeden önce: `npm run lint && npm run typecheck && npm test && npm run build`
- Alt klasör yayınını denemek için: `BASE_PATH=/depo npm run build && BASE_PATH=/depo npm run preview`

## Yapı

- `content/`: tüm içerik. `products/`, `categories/`, `collections/` (JSON), `pages/` (Markdown + frontmatter), `site.json`, `home.json`, `images/` (orijinal fotoğraflar). Dosya adı = sayfa adresi.
- `src/lib/content.ts`: içeriği okur ve doğrular. Yalnızca build'de çalışır.
- `src/entry-server.tsx`: adres listesi (`routes`), `<head>`, robots, sitemap, manifest. `src/seo.ts`: JSON-LD. `src/llms.ts`: llms.txt.
- `src/cms.ts`: `/admin` formları. `admin/config.yml` bundan üretilir; depo adı CI'da `GITHUB_REPOSITORY`'den gelir.
- `src/pages/`, `src/components/`: React. Sayfa verisi HTML'e JSON olarak gömülür ve `entry-client.tsx` onu hydrate eder.
- `scripts/`: `images.ts` (fotoğraf küçültme) → `vp build` → `prerender.ts` → `check-dist.ts`.
- `public/img` ve `src/generated` üretilir; elle düzenleme, commit'leme.

## Kurallar

- **Alan ekler veya adını değiştirirsen üç yeri birlikte güncelle:** `src/lib/types.ts`, `src/cms.ts`, `content/`. CMS'te tanımsız alanlar panelden kaydedilince kaybolabilir.
- Panel boş bırakılan isteğe bağlı alanları hiç yazmayabilir; kodda eksik olabileceklerini varsay.
- Testler gerçek fiyatlara veya ürün adlarına bağlı olmasın; yoksa panelden yapılan sıradan bir değişiklik yayını durdurur. `content/` bu yüzden Biome dışındadır.
- Site içi bağlantılarda `<A href="/...">` veya `url()` kullan. Düz `<a href="/...">`, site alt klasörde yayınlandığında kırılır.
- İlk render sunucudakiyle aynı olmalı: `localStorage`, `location` gibi şeyleri `useIsClient()` veya efekt içinde oku.
- Yayındaki sayfa adreslerini (dosya adlarını) değiştirme; Google sıralaması ve paylaşılmış bağlantılar bozulur.
- Yasal metinleri (`gizlilik`, `mesafeli-satis`, `on-bilgilendirme`, `kullanim-kosullari`, `cerez-politikasi`) site sahibi açıkça istemedikçe değiştirme.
- Depo herkese açıktır: anahtar, müşteri bilgisi veya IBAN ekleme.
- `vite` ve `vitest` yerine `vite-plus` ve `vite-plus/test`'ten import et. `vite-plus` yükseltilirken `package.json` → `overrides.vite` de aynı sürümün `vite-plus-core` değerine çekilmeli.
- Sveltia CMS yükseltmek için `public/admin/index.html`'de sürümü ve `integrity` değerini birlikte değiştir:
  `curl -s https://unpkg.com/@sveltia/cms@SÜRÜM/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A`
