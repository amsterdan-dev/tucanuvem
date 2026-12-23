export function libraryDestination(value: unknown): string {
  if (typeof value !== 'string' || (!value.startsWith('/') || value.startsWith('//')) || /[\\\u0000-\u001f\u007f]/.test(value)) return '/'

  const localOrigin = 'https://tucanuvem.local'
  const url = new URL(value, localOrigin)
  if (url.origin !== localOrigin || (url.pathname !== '/' && !url.pathname.startsWith('/livros/'))) return '/'
  return url.pathname + url.search + url.hash
}
