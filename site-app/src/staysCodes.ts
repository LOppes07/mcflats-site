// Código Stays de cada apartamento, como aparece no motor de reservas (…/apartment/<código>).
// Reserva para quando a API ainda não devolve `stays_code` (servidor não atualizado): o site casa
// pelo nome padronizado. Levantado do motor de reservas atual em dez/2026.
import { prettyName } from './apiData';

const RAW: [string, string][] = [
  ['BK01H', 'LEBLON INN - APARTAMENTO 404'],
  ['DL02J', 'MC Flats Leblon Inn - Apartamento 307'],
  ['EC02I', 'MC FLATS TOP LEBLON - APARTAMENTO 801'],
  ['HR02E', 'MC FLATS IPANEMA BEACH STAR - APARTAMENTO 101'],
  ['HU02E', 'MC Flats Ipanema Beach Star - Suíte 106A'],
  ['HU03E', 'MC Flats Ipanema Beach Star - Suíte 106B'],
  ['HU04E', 'MC FLATS Ipanema Beach Star - Apartamento 107'],
  ['HU05E', 'MC FLATS IPANEMA BEACH STAR - APARTAMENTO 202'],
  ['HX01E', 'MC FLATS THE CLARIDGE - APARTAMENTO 306'],
  ['HX03E', 'MC FLATS Ipanema Beach Star - Apartamento 204'],
  ['HX04E', 'MC FLATS Ipanema Beach Star - Apartamento 304'],
  ['HX05E', 'MC FLATS IPANEMA BEACH STAR - APARTAMENTO 307'],
  ['HX06E', 'Mc Flats Ipanema Beach Star - 401'],
  ['HY02E', 'MC FLATS Ipanema Beach Star - Apartamento 403'],
  ['HY13E', 'MC FLATS Leblon Ocean Apartamento 907'],
  ['HZ06E', 'MC FLATS MONSIEUR LE BLOND - APARTAMENTO 606'],
  ['HZ10E', 'MC FLATS LEBLON INN - APARTAMENTO 406'],
  ['HZ11E', 'MC FLATS Leblon Inn - Apartamento 505'],
  ['HZ16E', 'MC FLATS THE CLARIDGE - APARTAMENTO 601'],
  ['HZ25E', 'MC FLATS THE CLARIDGE - APARTAMENTO 1101'],
  ['HZ29E', 'MC Flats The Claridge - Apartamento 1204'],
  ['IA03E', 'MC FLATS Country Residence Service -103'],
  ['IA06E', 'MC FLATS COUNTRY RESIDENCE- APARTAMENTO 107'],
  ['IV01H', 'MC FLATS Ipanema beach star - Apartamento 102'],
  ['IV02H', 'MC FLATS IPANEMA BEACH STAR - APARTAMENTO 201'],
  ['KD01H', 'MC FLATS IPANEMA BEACH STAR - APARTAMENTO 404'],
  ['NT02J', 'MC Flats Leblon Inn - Apartamento 704'],
  ['NT04J', 'MC Flats Leblon Inn - Apartamento 303'],
  ['NX01H', 'MC FLATS Leblon Inn - Apartamento 703'],
  ['OP01F', 'MC FLATS WAVE IPANEMA - APARTAMENTO 803'],
  ['QM02H', 'LEBLON INN - APARTAMENTO 107'],
  ['VT01G', 'IPANEMA BEACH STAR - APARTAMENTO 305'],
  ['XK02H', 'MC FLATS - IPANEMA BEACH STAR APARTAMENTO 301'],
];

let byName: Map<string, string> | null = null; // montado na 1ª chamada (evita ciclo de import com apiData)

export function staysCodeFor(name: string): string {
  if (!byName) byName = new Map(RAW.map(([code, title]) => [prettyName(title).toLowerCase(), code]));
  return byName.get(name.toLowerCase()) || '';
}
