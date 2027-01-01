/** Site içi bir yolu, sitenin yayınlandığı kök klasöre göre tamamlar. */
export function url(path: string): string {
  if (!path.startsWith('/')) return path
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path
}
