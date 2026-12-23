import { useEffect, useMemo, useState } from 'react';
import { api, ApiError, type Reservation } from '../api';
import { Icon, EmptyState, useToast, useConfirm } from '../ui';


const fmtMoney = (n: number) => 'R$ ' + Number(n).toLocaleString('pt-BR');
const fmtDate = (s: string) => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const STATUS: Record<string, { label: string; cls: string }> = {
  solicitada: { label: 'Solicitada', cls: 'warn' },
  confirmada: { label: 'Confirmada', cls: 'ok' },
  cancelada: { label: 'Cancelada', cls: 'muted' },
};
const waLink = (phone: string, code: string) => {
  const digits = (phone || '').replace(/\D/g, '');
  const num = digits.length >= 12 ? digits : '55' + digits;
  return `https://wa.me/${num}?text=${encodeURIComponent('Olá! Sobre a sua reserva ' + code + ' na MC Flats...')}`;
};

export default function Reservations() {
  const toast = useToast();
  const confirm = useConfirm();
  const [list, setList] = useState<Reservation[] | null>(null);
  const [filter, setFilter] = useState('all');
  const reload = () => api.listReservations().then(setList).catch(() => toast('Erro ao carregar reservas', 'err'));
  useEffect(() => { reload(); }, []);

  const setStatus = async (r: Reservation, status: Reservation['status']) => {
    if (status === 'cancelada') {
      const ok = await confirm({ title: 'Cancelar reserva', message: `Cancelar a reserva ${r.code} de ${r.name}?`, confirmLabel: 'Cancelar reserva', danger: true });
      if (!ok) return;
    }
    try { await api.setReservationStatus(r.id, status); await reload(); toast('Status atualizado', 'ok'); }
    catch (e) { toast(e instanceof ApiError ? e.message : 'Erro', 'err'); }
  };

  const filtered = useMemo(() => (list || []).filter((r) => filter === 'all' || r.status === filter), [list, filter]);
  const counts = useMemo(() => {
    const c = { all: (list || []).length, solicitada: 0, confirmada: 0, cancelada: 0 };
    (list || []).forEach((r) => { c[r.status]++; });
    return c;
  }, [list]);

  const chip = (v: string, label: string) => (
    <button key={v} onClick={() => setFilter(v)}
      className={`btn btn-sm ${filter === v ? 'btn-primary' : 'btn-ghost'}`}>{label}</button>
  );

  return (
    <div>
      <div className="flex gap-8" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        {chip('all', `Todas (${counts.all})`)}
        {chip('solicitada', `Solicitadas (${counts.solicitada})`)}
        {chip('confirmada', `Confirmadas (${counts.confirmada})`)}
        {chip('cancelada', `Canceladas (${counts.cancelada})`)}
      </div>

      {!list ? <div className="card card-pad"><p className="muted">Carregando…</p></div>
        : filtered.length === 0 ? (
          <div className="card"><EmptyState title="Nenhuma reserva aqui" text="Os pedidos de reserva feitos pelo site aparecem aqui para você confirmar ou cancelar." /></div>
        ) : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <table className="table">
              <thead><tr><th>Código</th><th>Hóspede</th><th>Imóvel</th><th>Período</th><th>Total</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="strong">{r.code}</td>
                    <td>
                      <div className="strong">{r.name || '—'}</div>
                      <div className="muted" style={{ fontSize: 12 }}>{r.email}{r.phone ? ' · ' + r.phone : ''}</div>
                      {r.cpf && <div className="muted" style={{ fontSize: 12 }}>CPF: {r.cpf}</div>}
                    </td>
                    <td>{r.property_name || '—'}</td>
                    <td>{fmtDate(r.checkin)} a {fmtDate(r.checkout)}<div className="muted" style={{ fontSize: 12 }}>{r.nights} noites · {r.guests} hósp.</div></td>
                    <td className="strong">{fmtMoney(r.total)}</td>
                    <td>
                      <span className={`badge ${STATUS[r.status].cls}`}>{STATUS[r.status].label}</span>
                      {r.payment_method && <div className="muted" style={{ fontSize: 11.5, marginTop: 5 }}>{r.payment_method === 'pix' ? 'Pix' : 'Cartão'}</div>}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {r.phone && <a className="btn btn-ghost btn-sm" href={waLink(r.phone, r.code)} target="_blank" rel="noreferrer" title="WhatsApp">✆</a>}
                      {r.status !== 'confirmada' && <button className="btn btn-ghost btn-sm" style={{ marginLeft: 6 }} onClick={() => setStatus(r, 'confirmada')} title="Confirmar"><Icon name="check" size={14} /></button>}
                      {r.status !== 'cancelada' && <button className="btn btn-danger btn-sm" style={{ marginLeft: 6 }} onClick={() => setStatus(r, 'cancelada')} title="Cancelar"><Icon name="x" size={14} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

    </div>
  );
}
