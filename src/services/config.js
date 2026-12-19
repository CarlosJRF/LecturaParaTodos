/** URL absoluta bajo la base de la app (funciona en navegador, Vitest y GitHub Pages). */
export function apiUrl(path) {
  return new URL(`${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`, window.location.origin).toString()
}
