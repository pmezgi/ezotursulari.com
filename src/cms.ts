/** /admin panelinin (Sveltia CMS) ayarları. content/ içindeki dosyaların formlarını tanımlar. */
import { site } from './lib/content.ts'
import { url } from './lib/url.ts'

type Field = Record<string, unknown>
const field = (name: string, label: string, widget: string, extra: Field = {}): Field => ({
  name,
  label,
  widget,
  ...extra,
})
const text = (name: string, label: string, extra?: Field) => field(name, label, 'string', extra)
const long = (name: string, label: string, extra?: Field) => field(name, label, 'text', extra)
const group = (name: string, label: string, fields: Field[], extra?: Field) =>
  field(name, label, 'object', { fields, collapsed: true, ...extra })
const list = (name: string, label: string, label_singular: string, fields: Field[], extra?: Field) =>
  field(name, label, 'list', { label_singular, fields, ...extra })
const textList = (name: string, label: string, item: Field, extra?: Field) =>
  field(name, label, 'list', { field: item, ...extra })

const photo = [
  field('src', 'Fotoğraf', 'image'),
  text('alt', 'Fotoğraf açıklaması', {
    required: false,
    hint: 'Görme engelliler ve Google için. Ör: Cam kavanozda acı biber turşusu',
  }),
]
const seo = group('seo', 'Google görünümü', [
  text('title', 'Başlık', { hint: 'Google sonuçlarında görünen başlık (en fazla ~60 karakter)' }),
  long('description', 'Açıklama', { hint: 'Başlığın altındaki kısa metin (en fazla ~155 karakter)' }),
])

const products = {
  name: 'products',
  label: 'Ürünler',
  label_singular: 'Ürün',
  folder: 'content/products',
  extension: 'json',
  format: 'json',
  create: true,
  slug: '{{title}}',
  summary: '{{title}}',
  sortable_fields: ['title', 'category'],
  view_groups: [{ label: 'Kategori', field: 'category' }],
  fields: [
    text('title', 'Ürün adı'),
    field('published', 'Sitede göster', 'boolean', { default: true, required: false }),
    field('category', 'Kategori', 'relation', {
      collection: 'categories',
      value_field: '{{slug}}',
      display_fields: ['title'],
      search_fields: ['title'],
    }),
    long('description', 'Açıklama'),
    list('images', 'Fotoğraflar', 'Fotoğraf', photo, { min: 1, hint: 'İlk fotoğraf listelerde görünür' }),
    list(
      'variants',
      'Boyut ve fiyatlar',
      'Seçenek',
      [
        text('size', 'Boyut', { hint: 'Ör: 660 ml veya 1 L' }),
        field('pack', 'Ambalaj', 'select', { options: ['Cam Kavanoz', 'Plastik'] }),
        field('price', 'Fiyat (TL)', 'number', { value_type: 'float', min: 1 }),
        text('sku', 'Ürün kodu', { required: false }),
        field('inStock', 'Stokta var', 'boolean', { default: true, required: false }),
      ],
      { min: 1, summary: '{{fields.size}} / {{fields.pack}} – {{fields.price}} TL' },
    ),
    textList('badges', 'Özellik etiketleri', text('badge', 'Etiket'), {
      required: false,
      default: ['İlaçsız', 'Katkısız'],
    }),
    long('ingredients', 'İçindekiler', { required: false }),
    long('allergens', 'Alerjen', { required: false }),
    long('storage', 'Saklama koşulları', { required: false }),
    text('shelfLife', 'Raf ömrü', { required: false }),
    text('origin', 'Menşei', { required: false }),
    text('production', 'Üretim şekli', { required: false }),
    seo,
  ],
}

const categories = {
  name: 'categories',
  label: 'Kategoriler',
  label_singular: 'Kategori',
  folder: 'content/categories',
  extension: 'json',
  format: 'json',
  create: true,
  slug: '{{title}}',
  fields: [
    text('title', 'Kategori adı'),
    field('order', 'Menüdeki sırası', 'number', { value_type: 'int', min: 1 }),
    field('tone', 'Renk', 'select', {
      options: [
        { label: 'Yeşil', value: 'primary' },
        { label: 'Kırmızı', value: 'destructive' },
        { label: 'Mavi', value: 'bestseller' },
        { label: 'Sarı', value: 'amber' },
        { label: 'Gri', value: 'muted' },
      ],
    }),
    long('description', 'Açıklama'),
    seo,
  ],
}

const collections = {
  name: 'collections',
  label: 'Koleksiyonlar',
  label_singular: 'Koleksiyon',
  folder: 'content/collections',
  extension: 'json',
  format: 'json',
  create: true,
  slug: '{{title}}',
  fields: [
    text('title', 'Koleksiyon adı'),
    long('description', 'Açıklama'),
    field('allProducts', 'Tüm ürünleri göster', 'boolean', { default: false, required: false }),
    field('products', 'Ürünler', 'relation', {
      collection: 'products',
      multiple: true,
      required: false,
      value_field: '{{slug}}',
      display_fields: ['title'],
      search_fields: ['title'],
    }),
    seo,
  ],
}

const pages = {
  name: 'pages',
  label: 'Sayfalar',
  label_singular: 'Sayfa',
  folder: 'content/pages',
  extension: 'md',
  format: 'yaml-frontmatter',
  create: true,
  delete: false,
  slug: '{{title}}',
  fields: [
    text('title', 'Başlık'),
    long('description', 'Google açıklaması'),
    text('notice', 'Başlık altı uyarısı', { required: false }),
    long('lead', 'Giriş cümlesi', { required: false }),
    field('body', 'Metin', 'markdown'),
  ],
}

const settings = {
  name: 'settings',
  label: 'Ana sayfa ve ayarlar',
  files: [
    {
      name: 'site',
      label: 'Site ayarları',
      file: 'content/site.json',
      fields: [
        text('name', 'Site adı'),
        text('url', 'Site adresi', { hint: 'Alan adı değişmedikçe dokunmayın' }),
        long('tagline', 'Sayfa altındaki slogan'),
        long('description', 'Kısa tanıtım'),
        group('announcement', 'Üstteki duyuru şeridi', [
          field('enabled', 'Göster', 'boolean', { required: false }),
          text('text', 'Duyuru'),
          text('linkText', 'Bağlantı yazısı', { required: false }),
          text('linkUrl', 'Bağlantı adresi', { required: false }),
        ]),
        group('contact', 'İletişim', [
          text('email', 'E-posta'),
          text('city', 'Şehir'),
          text('instagram', 'Instagram kullanıcı adı', { hint: '@ işareti olmadan' }),
        ]),
        group('whatsapp', 'WhatsApp siparişi', [
          text('phone', 'Telefon', { hint: 'Ülke koduyla, ör: +905551112233' }),
          text('greeting', 'Mesajın ilk cümlesi'),
          long('closing', 'Mesajın sonu', { required: false }),
        ]),
        group('shipping', 'Kargo', [
          field('fee', 'Kargo ücreti (TL)', 'number', {
            value_type: 'float',
            min: 0,
            hint: 'Yalnızca Google’a bildirilir, sitede yazmaz. Ücret sabit değilse 0 yazın.',
          }),
          field('minDays', 'En az kaç iş günü', 'number', { value_type: 'int' }),
          field('maxDays', 'En çok kaç iş günü', 'number', { value_type: 'int' }),
          text('summary', 'Ürün sayfasındaki kısa not'),
          text('cartNote', 'Sepetteki not'),
          textList('details', 'Ürün sayfasındaki “Kargo ve İade” metni', long('text', 'Paragraf')),
        ]),
        text('paymentNote', 'Sayfa altındaki ödeme notu'),
      ],
    },
    {
      name: 'home',
      label: 'Ana sayfa',
      file: 'content/home.json',
      fields: [
        seo,
        group('hero', 'Karşılama', [
          text('title', 'Başlık'),
          text('text', 'Alt yazı'),
          text('buttonText', 'Düğme'),
        ]),
        list('values', 'Değerler şeridi', 'Değer', [
          field('icon', 'Simge', 'select', {
            options: [
              { label: 'Filiz', value: 'sprout' },
              { label: 'Yaprak', value: 'leaf' },
              { label: 'Paket', value: 'package' },
              { label: 'Kamyon', value: 'truck' },
            ],
          }),
          text('text', 'Yazı'),
        ]),
        text('productsTitle', 'Ürünler başlığı'),
        text('categoriesTitle', 'Kategoriler başlığı'),
        group('craft', 'Fotoğraflı bölüm', [
          text('title', 'Başlık'),
          long('text', 'Metin'),
          text('buttonText', 'Düğme'),
          group('image', 'Fotoğraf', photo),
        ]),
        group('why', 'Neden biz?', [
          text('title', 'Başlık'),
          list('items', 'Maddeler', 'Madde', [text('title', 'Başlık'), long('text', 'Metin')]),
        ]),
        group('instagram', 'Instagram bölümü', [text('title', 'Başlık'), long('text', 'Metin')]),
        group('faq', 'Sık sorulan sorular', [
          text('eyebrow', 'Üst yazı'),
          text('title', 'Başlık'),
          text('text', 'Alt yazı'),
          list('items', 'Sorular', 'Soru', [text('question', 'Soru'), long('answer', 'Cevap')]),
        ]),
        group('story', 'Hikâyemiz', [
          text('title', 'Başlık'),
          textList('paragraphs', 'Paragraflar', long('text', 'Paragraf')),
        ]),
      ],
    },
  ],
}

/** JSON, geçerli bir YAML olduğu için config.yml olarak doğrudan kullanılabilir. */
export const cmsConfig = ({ repo, branch }: { repo: string; branch: string }): string =>
  JSON.stringify(
    {
      backend: { name: 'github', repo, branch, auth_methods: ['token'] },
      site_url: site.url,
      display_url: site.url,
      logo: { src: url('/icon.svg') },
      media_folder: 'content/images',
      public_folder: '/images',
      media_libraries: {
        default: {
          config: {
            max_file_size: 20_000_000,
            slugify_filename: true,
            transformations: { raster_image: { format: 'webp', quality: 88, width: 2048, height: 2048 } },
          },
        },
      },
      slug: { encoding: 'ascii', clean_accents: true },
      collections: [products, settings, categories, collections, pages],
    },
    null,
    2,
  )
