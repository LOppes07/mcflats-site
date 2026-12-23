import { type Apt } from './data';
import { staysCodeFor } from './staysCodes';

// URL base da API. Vazio = mesma origem (em produção o nginx faz proxy de /api e /uploads).
// Em dev, o proxy do vite.config aponta /api e /uploads para a API local.
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export type PublicSettings = {
  brand_name: string;
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  address: string;
  instagram_url: string;
  facebook_url: string;
  cleaning_fee: string;
  hero_title: string;
  hero_subtitle: string;
  stat_years: string;
  stat_rating: string;
  stat_reviews: string;
  stat_rating_source?: string; // sem fonte, a nota não é exibida
  institutional_about: string;
  // títulos de seção + textos de marketing (editáveis no painel)
  dif_eyebrow: string;
  dif_title: string;
  depo_eyebrow: string;
  depo_title: string;
  invest_eyebrow: string;
  invest_title: string;
  invest_subtitle: string;
  invest_cta: string;
  owner_title: string;
  owner_text: string;
  owner_cta: string;
  // imagens do site (URL vinda do painel; vazio = usa a imagem embutida)
  hero_image?: string;
  image_ipanema?: string;
  image_leblon?: string;
  cancel_policy?: string;
  // Motor de reservas (Stays): endereço base. Vazio = "Reservar" abre o WhatsApp.
  // Hoje: https://www.mcflats.com.br · depois da troca de domínio: https://reservas.mcflats.com.br
  booking_base_url?: string;
  house_checkin?: string;
  house_checkout?: string;
  house_rules?: string;
  weekly_discount?: string;
  monthly_discount?: string;
  ota_savings?: string;
  min_advance_days?: string;   // antecedência mínima de reserva, em dias (1 = ~24h)
  min_nights_global?: string;  // diárias mínimas globais
  // listas em JSON (opcionais — se ausentes, o site usa os defaults embutidos)
  diferenciais_json?: string;
  depoimentos_json?: string;
  faqs_json?: string;
};

/** Parseia uma lista JSON das configurações; usa o fallback se vazio/inválido. */
export function parseList<T>(raw: string | undefined, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) && v.length ? v : fallback;
  } catch {
    return fallback;
  }
}

export const DEFAULT_SETTINGS: PublicSettings = {
  brand_name: 'MC Flats',
  contact_phone: '+55 21 2523-5959',
  contact_whatsapp: '5521981366864',
  contact_email: 'reservas@mcflats.com.br',
  address: 'Zona Sul · Rio de Janeiro',
  instagram_url: 'https://www.instagram.com/mcflatsrio/',
  facebook_url: 'https://www.facebook.com/mcflats/',
  cleaning_fee: '180',
  hero_title: 'Apartamentos em Ipanema e Leblon, a minutos da praia',
  hero_subtitle:
    'Flats para temporada a poucas quadras da praia, em prédios com recepção 24 horas. Desde 1992.',
  stat_years: '30+',
  stat_rating: '',
  stat_reviews: '',
  stat_rating_source: '',
  institutional_about:
    'Administramos flats em Ipanema e Leblon desde 1992. Os apartamentos ficam em prédios com recepção 24 horas, e cada reserva é combinada direto com a nossa equipe.',
  dif_eyebrow: 'Na estadia',
  dif_title: 'O que está incluído',
  depo_eyebrow: 'Quem se hospeda, volta',
  depo_title: 'Histórias de quem viveu a Zona Sul com a gente',
  invest_eyebrow: 'Compra e venda de apart hotel',
  invest_title: 'Invista em imóveis no Rio de Janeiro',
  invest_subtitle:
    'Ajudamos investidores a comprar e vender unidades de apart hotel em Ipanema e Leblon. São imóveis muito procurados para temporada, com bom potencial de retorno. Cuidamos desde a escolha da unidade até a administração da locação.',
  invest_cta: 'Falar com um consultor',
  owner_title: 'Tem um imóvel na Zona Sul? Deixe ele render.',
  owner_text:
    'Cuidamos da divulgação, das reservas, da hospedagem e do repasse do seu imóvel, com transparência e o conhecimento de quem atua no bairro há mais de 30 anos. Você recebe e a gente opera.',
  owner_cta: 'Anunciar meu imóvel',
  booking_base_url: 'https://www.mcflats.com.br',
  cancel_policy: 'Cancelamento gratuito até 7 dias antes do check-in. Após esse prazo, a primeira diária não é reembolsável.',
  house_checkin: 'a partir das 15h',
  house_checkout: 'até as 11h',
  house_rules: 'Não são permitidas festas ou eventos. Silêncio a partir das 22h. Proibido fumar nas áreas internas do apartamento.',
  weekly_discount: '10',
  monthly_discount: '20',
  ota_savings: '15',
  min_advance_days: '1',
  min_nights_global: '2',
};

type ApiProperty = {
  id: string; name: string; hood: 'ipanema' | 'leblon';
  bedrooms: number; bathrooms: number; guests: number; price: number;
  rating: number; reviews: number; tag: string;
  description?: string; amenities?: string[]; featured?: boolean; min_nights?: number;
  lat?: number | null; lng?: number | null; stays_code?: string;
  photos: { url: string }[];
};

/** Textos de fábrica antigos que um servidor ainda não atualizado pode devolver → padrão novo. */
const LEGACY: Partial<Record<keyof PublicSettings, string[]>> = {
  hero_title: ['Apartamentos premium em Ipanema e Leblon'],
  hero_subtitle: ['Hospedagem, locação por temporada e administração de imóveis com a experiência de quem conhece a Zona Sul do Rio há mais de 30 anos.', 'Temporada, hospedagem e administração de imóveis na Zona Sul do Rio, com o cuidado de quem conhece cada quadra há mais de 30 anos.'],
  institutional_about: ['Conhecemos cada quadra de Ipanema e Leblon. Cuidamos da hospedagem dos nossos hóspedes e da rentabilidade dos nossos proprietários com a mesma dedicação.'],
  stat_rating: ['4.9'],
  stat_reviews: ['1.240'],
  dif_eyebrow: ['A experiência MC Flats'],
  dif_title: ['Conforto de casa, com serviço de hotel'],
};
// Descrições antigas (genéricas) dos diferenciais → texto direto.
const OLD_DIF: Record<string, { title: string; desc: string }> = {
  "Apartamento sempre limpo e organizado, com o cuidado diário de um hotel.": {
    "title": "Serviço de arrumação",
    "desc": "Limpeza do apartamento durante a estadia."
  },
  "Estação de trabalho e internet de alta velocidade em todas as unidades.": {
    "title": "Espaço para trabalho",
    "desc": "Wi-Fi e mesa de trabalho em todas as unidades."
  },
  "Utensílios e eletrodomésticos prontos para você cozinhar à vontade.": {
    "title": "Cozinha completa",
    "desc": "Cozinha equipada com utensílios para o dia a dia."
  },
  "Estacionamento incluso para você chegar de carro sem preocupação.": {
    "title": "Vaga de garagem",
    "desc": "Unidades com vaga para quem chega de carro. Veja na página de cada apartamento."
  },
  "Unidades com vaga para quem chega de carro. Veja na página de cada apartamento.": {
    "title": "Vaga de garagem",
    "desc": "Unidades com vaga para quem chega de carro. Veja na página de cada apartamento."
  },
  "Atendimento a qualquer hora, com check-in noturno quando você precisar.": {
    "title": "Recepção 24 horas",
    "desc": "Recepção no prédio a qualquer hora, inclusive para chegadas de madrugada."
  },
  "Unidades selecionadas recebem o seu melhor amigo de quatro patas.": {
    "title": "Pet friendly",
    "desc": "Algumas unidades aceitam animais. Pergunte antes de reservar."
  }
};
const FAKE_DEPO = new Set(['Marina A.', 'Carlos R.', 'Juliana e Pedro']);

/** Aplica no site as mesmas correções que a migração do servidor faz, para valer com qualquer versão da API. */
export function sanitizeSettings(st: PublicSettings): PublicSettings {
  const out = { ...st };
  for (const [k, olds] of Object.entries(LEGACY) as [keyof PublicSettings, string[]][]) {
    if (olds.includes(String(out[k] ?? '').trim())) (out as Record<string, unknown>)[k] = DEFAULT_SETTINGS[k];
  }
  if (!out.instagram_url) out.instagram_url = DEFAULT_SETTINGS.instagram_url;
  if (!out.facebook_url) out.facebook_url = DEFAULT_SETTINGS.facebook_url;
  // depoimentos de exemplo (fictícios) nunca aparecem
  try {
    const d = JSON.parse(out.depoimentos_json || '[]');
    if (Array.isArray(d)) out.depoimentos_json = JSON.stringify(d.filter((x) => !FAKE_DEPO.has(String(x?.name))));
  } catch { out.depoimentos_json = '[]'; }
  if (out.faqs_json) out.faqs_json = out.faqs_json.replace('confirma a disponibilidade na hora, sem enrolação.', 'confirma a disponibilidade antes de qualquer pagamento.');
  if (out.diferenciais_json) {
    try {
      const d = JSON.parse(out.diferenciais_json);
      if (Array.isArray(d)) out.diferenciais_json = JSON.stringify(d.map((x) => (OLD_DIF[x?.desc] ? { ...x, ...OLD_DIF[x.desc] } : x)));
    } catch { /* mantém */ }
  }
  return out;
}

const SMALL = new Set(['de', 'do', 'da', 'dos', 'das', 'e']);
/**
 * Padroniza o nome que vem do Stays, que mistura caixa alta e formatos:
 * "IPANEMA BEACH STAR - APARTAMENTO 101", "Ipanema Beach Star - 401", "Leblon Ocean Apartamento 907"
 * → "Ipanema Beach Star · Apartamento 101" / "· Apartamento 401" / "Leblon Ocean · Apartamento 907".
 */
export function prettyName(raw: string): string {
  let n = String(raw || '').replace(/^\s*mc\s*flats\s*[-–]?\s*/i, '').replace(/\s+/g, ' ').trim();
  n = n.toLowerCase().split(' ').map((w, i) => {
    if (/\d/.test(w)) return w.toUpperCase();          // 121b → 121B
    if (i > 0 && SMALL.has(w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
  // separador único entre prédio e unidade
  n = n.replace(/Residence Service/, 'Residence');
  n = n.replace(/\s*[-–]\s*/g, ' · ').replace(/\s+(Apartamento|Suíte|Suite)\s+/i, (_m, w) => ' · ' + w + ' ');
  n = n.replace(/ · · /g, ' · ').replace(/^· |\s·$/g, '');
  // "Prédio · 401" → "Prédio · Apartamento 401"
  n = n.replace(/ · (\d+[A-Z]?)$/, ' · Apartamento $1');
  return n;
}

/**
 * Carrega imóveis + configurações do painel/API. Se a API estiver indisponível, retorna null
 * e o site mostra um aviso com o WhatsApp (sem apartamentos de exemplo).
 */
export async function loadSiteData(): Promise<{ apts: Apt[]; settings: PublicSettings } | null> {
  try {
    const [props, settings] = await Promise.all([
      fetch(`${API_BASE}/api/public/properties`).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`${API_BASE}/api/public/settings`).then((r) => (r.ok ? r.json() : Promise.reject())),
    ]);
    const apts: Apt[] = (props as ApiProperty[]).map((p) => ({
      id: String(p.id), name: prettyName(p.name), hood: p.hood, bd: p.bedrooms, ba: p.bathrooms,
      guests: p.guests, price: p.price, rating: p.rating, reviews: p.reviews, tag: p.tag || '',
      imgs: p.photos?.length ? p.photos.map((ph) => ph.url) : [],
      description: p.description || '', amenities: p.amenities || [], featured: !!p.featured,
      min_nights: p.min_nights || 1, lat: p.lat ?? null, lng: p.lng ?? null,
      stays_code: p.stays_code || staysCodeFor(prettyName(p.name)),
    }));
    return { apts, settings: sanitizeSettings({ ...DEFAULT_SETTINGS, ...settings }) };
  } catch {
    return null;
  }
}


// ---------------------------------------------------------------- Área do Hóspede
export type Guest = { id: string; name: string; email: string; phone: string };
export type Reservation = {
  id: string; code: string; property_name: string | null; hood?: string;
  checkin: string; checkout: string; guests: number; nights: number;
  total: number; status: 'solicitada' | 'confirmada' | 'cancelada'; created_at: string;
};

async function jreq(path: string, opts: RequestInit = {}) {
  // FormData define o próprio Content-Type (com boundary) — não forçar JSON nesse caso.
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      headers: opts.body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      ...opts,
      // 60s: criar reserva faz 2 chamadas ao Stays (buscar/criar cliente + criar reserva),
      // cada uma até 20s — um timeout curto abortaria o pedido do hóspede no meio.
      signal: opts.signal ?? AbortSignal.timeout(60000),
    });
  } catch {
    throw new Error('Falha de conexão. Verifique sua internet e tente novamente.');
  }
  const text = await res.text();
  // O corpo pode não ser JSON (ex.: 413 de upload grande) — não deixar o JSON.parse mascarar o erro real.
  let data: { error?: string } | null = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    if (res.status === 413) throw new Error('Arquivo muito grande. Envie uma imagem de até 12 MB.');
    throw new Error(data?.error || 'Erro na requisição');
  }
  return data;
}

export const guestApi = {
  me: () => jreq('/api/guest/me') as Promise<{ guest: Guest }>,
  login: (email: string, password: string) =>
    jreq('/api/guest/login', { method: 'POST', body: JSON.stringify({ email, password }) }) as Promise<{ guest: Guest }>,
  google: (payload: { credential?: string; accessToken?: string }) =>
    jreq('/api/guest/google', { method: 'POST', body: JSON.stringify(payload) }) as Promise<{ guest: Guest }>,
  config: () => jreq('/api/public/config') as Promise<{ googleClientId: string }>,
  register: (d: { name: string; email: string; password: string; phone?: string }) =>
    jreq('/api/guest/register', { method: 'POST', body: JSON.stringify(d) }) as Promise<{ guest: Guest }>,
  logout: () => jreq('/api/guest/logout', { method: 'POST' }),
  deleteAccount: () => jreq('/api/guest/me', { method: 'DELETE' }),
  reservations: () => jreq('/api/guest/reservations') as Promise<Reservation[]>,
  createReservation: (d: { property_id: string; checkin: string; checkout: string; guests: number; name: string; email: string; phone: string; cpf: string; payment_method: 'pix' | 'cartao' }) =>
    jreq('/api/reservations', { method: 'POST', body: JSON.stringify(d) }) as Promise<{ id: string; code: string; total: number; nights: number; staysSynced?: boolean; staysCode?: string | null }>,
  availability: (propertyId: string) =>
    jreq(`/api/public/availability/${propertyId}`) as Promise<{ start: string; end: string }[]>,
  search: (checkin: string, checkout: string, guests: number) =>
    jreq(`/api/public/search?checkin=${checkin}&checkout=${checkout}&guests=${guests}`) as Promise<Array<{ id: string | number }>>,
  // Preço REAL da estadia (total do Stays nas datas) — bate com o Stays (temporada + taxas).
  price: (propertyId: string, checkin: string, checkout: string, guests: number) =>
    jreq(`/api/public/price?property_id=${encodeURIComponent(propertyId)}&checkin=${checkin}&checkout=${checkout}&guests=${guests}`) as Promise<{ total: number; nights: number; fees: number; source: 'stays' | 'flat' }>,
};

/**
 * Link para concluir a reserva no motor da Stays, já com apartamento, datas e hóspedes.
 * Formato do motor: <base>/pt/apartment/<código>?from=AAAA-MM-DD&to=AAAA-MM-DD&persons=N
 * Sem endereço base ou sem código do apartamento → null (o site cai no WhatsApp).
 */
export function bookingUrl(base: string | undefined, code: string | undefined, ci: string, co: string, guests: number): string | null {
  const b = (base || '').trim().replace(/\/+$/, '');
  if (!b || !code || !/^https:\/\//.test(b)) return null;
  const q = new URLSearchParams();
  if (ci && co && ci < co) { q.set('from', ci); q.set('to', co); }
  q.set('persons', String(Math.max(1, guests || 1)));
  return `${b}/pt/apartment/${encodeURIComponent(code)}?${q.toString()}`;
}
