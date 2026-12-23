// Fotos dos apartamentos vêm sempre do painel/API (Stays ou upload). Sem foto → placeholder neutro,
// nunca uma imagem de banco que não seja do apartamento.
const NO_PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#eef3f8"/><text x="200" y="158" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="16" fill="#9aa9bb">Fotos em breve</text></svg>');

export function imgU(id?: string): string {
  if (!id) return NO_PHOTO;
  // URL pronta (painel/API: http(s) ou /uploads/..) → usa direto.
  if (/^https?:\/\//.test(id) || id.startsWith('/')) return id;
  return NO_PHOTO;
}
