import { useEffect, useRef, useState } from 'react';
import { api, ApiError, type Settings as S } from '../api';
import { Icon, useToast } from '../ui';

type FieldDef = { key: string; label: string; hint?: string; area?: boolean; wide?: boolean };
type ImgDef = { key: string; label: string; hint?: string };
type Tab = { id: string; label: string; icon: string; desc: string; fields?: FieldDef[]; images?: ImgDef[] };

const IMAGES: ImgDef[] = [
  { key: 'hero_image', label: 'Banner principal (topo do site)', hint: 'Imagem horizontal, ideal 1600×900 ou maior. É o fundo do topo da página inicial.' },
  { key: 'image_ipanema', label: 'Card do bairro Ipanema', hint: 'Foto horizontal 4:3, ideal 1600×1200 (mínimo 1200×900), JPG até ~500 KB. O card corta as bordas conforme a tela: mantenha o assunto principal no centro. A parte de baixo fica sob o texto e um degradê escuro.' },
  { key: 'image_leblon', label: 'Card do bairro Leblon', hint: 'Foto horizontal 4:3, ideal 1600×1200 (mínimo 1200×900), JPG até ~500 KB. O card corta as bordas conforme a tela: mantenha o assunto principal no centro. A parte de baixo fica sob o texto e um degradê escuro.' },
];

const TABS: Tab[] = [
  {
    id: 'contato', label: 'Contato', icon: 'users', desc: 'Telefones, e-mail, endereço e redes sociais exibidos no site.',
    fields: [
      { key: 'contact_whatsapp', label: 'WhatsApp (só números, com DDI)', hint: 'Ex: 5521981366864 — usado em todos os botões de WhatsApp do site.' },
      { key: 'contact_phone', label: 'Telefone exibido' },
      { key: 'contact_email', label: 'E-mail de reservas' },
      { key: 'address', label: 'Endereço / região', wide: true },
      { key: 'instagram_url', label: 'Instagram (URL completa)' },
      { key: 'facebook_url', label: 'Facebook (URL completa)' },
    ],
  },
  {
    id: 'textos', label: 'Textos', icon: 'edit', desc: 'Títulos e textos da página inicial. Escreva de forma direta, como você falaria com um hóspede.',
    fields: [
      { key: 'hero_title', label: 'Título do topo', wide: true },
      { key: 'hero_subtitle', label: 'Texto abaixo do título', area: true, wide: true },
      { key: 'institutional_about', label: 'Apresentação da MC Flats', area: true, wide: true },
      { key: 'dif_title', label: 'Título da lista de serviços', hint: 'Ex: O que está incluído', wide: true },
      { key: 'owner_title', label: 'Proprietários: título', wide: true },
      { key: 'owner_text', label: 'Proprietários: texto', area: true, wide: true },
      { key: 'owner_cta', label: 'Proprietários: texto do botão' },
      { key: 'invest_cta', label: 'Investidores: texto do botão' },
      { key: 'invest_title', label: 'Investidores: título', wide: true },
      { key: 'invest_subtitle', label: 'Investidores: texto', area: true, wide: true },
    ],
  },
  {
    id: 'reservas', label: 'Reservas', icon: 'calendar', desc: 'Para onde vai o botão "Reservar" e as regras mostradas na página de cada apartamento.',
    fields: [
      { key: 'booking_base_url', label: 'Endereço do sistema de reservas (Stays)', wide: true,
        hint: 'Começa com https://. Hoje: https://www.mcflats.com.br. Depois da troca de domínio: https://reservas.mcflats.com.br. Deixe vazio para o botão "Reservar" abrir o WhatsApp.' },
      { key: 'house_checkin', label: 'Check-in', hint: 'Ex: a partir das 15h' },
      { key: 'house_checkout', label: 'Check-out', hint: 'Ex: até as 11h' },
      { key: 'min_nights_global', label: 'Estadia mínima (noites)' },
      { key: 'min_advance_days', label: 'Antecedência mínima (dias)' },
      { key: 'cancel_policy', label: 'Política de cancelamento', area: true, wide: true },
      { key: 'house_rules', label: 'Regras da casa', area: true, wide: true },
    ],
  },
  {
    id: 'numeros', label: 'Números', icon: 'star', desc: 'A nota aparece na apresentação da página inicial só se a fonte estiver preenchida.',
    fields: [
      { key: 'stat_years', label: 'Anos de mercado', hint: 'Ex: 30+' },
      { key: 'stat_rating', label: 'Nota média', hint: 'Ex: 4,9 — deixe vazio para não exibir.' },
      { key: 'stat_reviews', label: 'Quantidade de avaliações', hint: 'Opcional. Ex: 1.240' },
      { key: 'stat_rating_source', label: 'Fonte da nota', hint: 'Obrigatório para exibir a nota. Ex: Airbnb, Booking, Google.' },
    ],
  },
  { id: 'imagens', label: 'Imagens', icon: 'upload', desc: 'Troque o banner do topo e as fotos dos bairros na página inicial.', images: IMAGES },
];

function ImageField({ def, value, onChange }: { def: ImgDef; value: string; onChange: (v: string) => void }) {
  const toast = useToast();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try { const { url } = await api.uploadSettingImage(file); onChange(url); toast('Imagem enviada — clique em Salvar para publicar', 'ok'); }
    catch (e) { toast(e instanceof ApiError ? e.message : 'Erro no upload', 'err'); }
    finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  };
  return (
    <div style={{ marginBottom: 22 }}>
      <label style={{ font: '700 11px/1 var(--font)', letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>{def.label}</label>
      <div className="flex gap-16" style={{ alignItems: 'flex-start' }}>
        <div style={{ width: 200, height: 120, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--line)', background: 'var(--surface-2)', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {value
            ? <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span className="muted" style={{ fontSize: 12, textAlign: 'center', padding: 10 }}>Usando a imagem padrão do site</span>}
        </div>
        <div style={{ flex: 1 }}>
          <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <div className="flex gap-8">
            <button className="btn btn-ghost btn-sm" onClick={() => ref.current?.click()} disabled={busy}>
              <Icon name="upload" size={14} /> {busy ? 'Enviando…' : value ? 'Trocar imagem' : 'Enviar imagem'}
            </button>
            {value && <button className="btn btn-ghost btn-sm" onClick={() => onChange('')} title="Voltar ao padrão"><Icon name="trash" size={13} /> Remover</button>}
          </div>
          {def.hint && <p className="muted" style={{ fontSize: 12, marginTop: 10, lineHeight: 1.5 }}>{def.hint}</p>}
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const toast = useToast();
  const [data, setData] = useState<S | null>(null);
  const [tab, setTab] = useState('contato');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => { api.getSettings().then(setData).catch(() => toast('Erro ao carregar', 'err')); }, []);

  const set = (k: string, v: string) => { setData((d) => ({ ...(d as S), [k]: v })); setDirty(true); };
  const save = async () => {
    if (!data) return;
    setBusy(true);
    try { await api.saveSettings(data); toast('Configurações salvas. O site já reflete as mudanças', 'ok'); setDirty(false); }
    catch (e) { toast(e instanceof ApiError ? e.message : 'Erro ao salvar', 'err'); }
    finally { setBusy(false); }
  };

  if (!data) return <div className="card card-pad"><p className="muted">Carregando…</p></div>;
  const active = TABS.find((t) => t.id === tab) || TABS[0];

  return (
    <div style={{ maxWidth: 780 }}>
      <div className="flex" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-ghost'}`}>
            <Icon name={t.icon} size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div className="card card-pad">
        <div style={{ marginBottom: 20 }}>
          <div className="section-title" style={{ margin: 0 }}>{active.label}</div>
          <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>{active.desc}</p>
        </div>
        {active.images && active.images.map((im) => (
          <ImageField key={im.key} def={im} value={data[im.key] || ''} onChange={(v) => set(im.key, v)} />
        ))}
        {active.fields && (
          <div className="row">
            {active.fields.map((fd) => (
              <div className="field" key={fd.key} style={fd.wide ? { gridColumn: '1 / -1' } : undefined}>
                <label>{fd.label}</label>
                {fd.area
                  ? <textarea className="textarea" value={data[fd.key] || ''} onChange={(e) => set(fd.key, e.target.value)} />
                  : <input className="input" value={data[fd.key] || ''} onChange={(e) => set(fd.key, e.target.value)} />}
                {fd.hint && <span className="hint">{fd.hint}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-12" style={{ position: 'sticky', bottom: 16, marginTop: 18 }}>
        <button className="btn btn-primary" onClick={save} disabled={busy || !dirty} style={{ padding: '12px 22px' }}>
          <Icon name="check" size={16} /> {busy ? 'Salvando…' : 'Salvar configurações'}
        </button>
        {dirty && <span className="badge warn">Alterações não salvas</span>}
      </div>
    </div>
  );
}
