import type { PublicSettings } from './apiData';
import type { Apt } from './data';
import { hashFor, type AppState, type LoadState, type Sort } from './state';
import { AptCard, CardSkeleton } from './cards';
import { SearchBar } from './Home';
import { Icon, LoadError, fmtDate, hoodLabel, plural } from './ui';

export function Results({ A, settings, apts, loadState }: { A: AppState; settings: PublicSettings; apts: Apt[]; loadState: LoadState }) {
  const list = A.filtered().map(A.mapApt);
  const { hood, favView, dateSearch } = A;
  const hasFilters = A.amenF.length > 0 || A.minBd > 0 || A.maxPrice > 0;
  const title = favView ? 'Seus favoritos' : hood === 'all' ? 'Apartamentos em Ipanema e Leblon' : `Apartamentos em ${hoodLabel(hood)}`;
  const sub = dateSearch
    ? `${fmtDate(A.checkin)} → ${fmtDate(A.checkout)} · ${plural(A.guests, 'hóspede')}`
    : favView ? 'Os apartamentos que você salvou ficam guardados neste aparelho.' : 'Escolha as datas para ver a disponibilidade e o preço exato da sua estadia.';
  const loading = loadState === 'loading' || (dateSearch && A.searching);
  const goHood = (h: 'all' | 'ipanema' | 'leblon') => A.go(dateSearch ? hashFor.search(h, A.checkin, A.checkout, A.guests) : hashFor.results(h));

  return (
    <main className="page">
      <div className="res-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Você está em">
            <a href="#/" onClick={(e) => { e.preventDefault(); A.go(hashFor.home()); }}>Início</a><i>/</i>
            <span>{favView ? 'Favoritos' : dateSearch ? 'Busca' : 'Apartamentos'}</span>
          </nav>
          <div className="res-hero__top">
            <div>
              <h1>{title}</h1>
              <p>{sub}</p>
            </div>
          </div>
          {!favView && <SearchBar A={A} settings={settings} compact />}
        </div>
      </div>

      <div className="filters">
        <div className="wrap filters__row">
          <button className={'chip' + (hood === 'all' && !favView ? ' is-on' : '')} onClick={() => goHood('all')}>Todos</button>
          <button className={'chip' + (hood === 'ipanema' && !favView ? ' is-on' : '')} onClick={() => goHood('ipanema')}>Ipanema</button>
          <button className={'chip' + (hood === 'leblon' && !favView ? ' is-on' : '')} onClick={() => goHood('leblon')}>Leblon</button>
          <button className={'chip' + (favView ? ' is-on' : '')} onClick={() => A.go(hashFor.favs())}><Icon n="heart" s={14} w={2} fill={favView ? 'currentColor' : 'none'} /> Favoritos{A.favs.length ? ` (${A.favs.length})` : ''}</button>
          <span className="filters__sep" />
          <select className={'chip-select' + (A.sort !== 'rel' ? ' is-on' : '')} value={A.sort} onChange={(e) => A.setSort(e.target.value as Sort)} aria-label="Ordenar">
            <option value="rel">Ordenar: relevância</option>
            <option value="low">Menor preço</option>
            <option value="high">Maior preço</option>
            {apts.some((a) => a.reviews > 0) && <option value="rate">Melhor avaliação</option>}
          </select>
          <select className={'chip-select' + (A.minBd ? ' is-on' : '')} value={A.minBd} onChange={(e) => A.setMinBd(Number(e.target.value))} aria-label="Quartos">
            <option value={0}>Quartos</option>
            <option value={1}>1+ quarto</option>
            <option value={2}>2+ quartos</option>
            <option value={3}>3+ quartos</option>
          </select>
          <select className={'chip-select' + (A.maxPrice ? ' is-on' : '')} value={A.maxPrice} onChange={(e) => A.setMaxPrice(Number(e.target.value))} aria-label="Preço máximo por noite">
            <option value={0}>Preço por noite</option>
            <option value={600}>até R$ 600</option>
            <option value={800}>até R$ 800</option>
            <option value={1000}>até R$ 1.000</option>
            <option value={1500}>até R$ 1.500</option>
          </select>
          {hasFilters && <button className="chip chip--danger" onClick={A.clearFilters}>Limpar filtros</button>}
        </div>
      </div>

      <div className="res-body">
        <div className="wrap">
          {loading ? (
            <>
              <div className="res-count">{loadState === 'loading' ? 'Carregando apartamentos…' : 'Consultando disponibilidade…'}</div>
              <div className="grid">{[0, 1, 2].map((i) => <CardSkeleton key={i} />)}</div>
            </>
          ) : loadState === 'error' ? (
            <LoadError onWa={() => A.openWa()} />
          ) : list.length === 0 ? (
            <div className="empty">
              <div className="empty__ic"><Icon n={favView ? 'heart' : 'search'} s={30} /></div>
              {favView && !A.favs.length ? (
                <>
                  <h3>Nenhum favorito ainda</h3>
                  <p>Toque no coração dos apartamentos para guardá-los aqui e comparar com calma.</p>
                  <button className="btn btn--primary" onClick={() => A.go(hashFor.results())}>Explorar apartamentos</button>
                </>
              ) : hasFilters ? (
                <>
                  <h3>Nenhum apartamento com esses filtros</h3>
                  <p>Tente remover algum filtro para ver mais opções.</p>
                  <button className="btn btn--primary" onClick={A.clearFilters}>Limpar filtros</button>
                </>
              ) : (
                <>
                  <h3>Sem disponibilidade nessas datas</h3>
                  <p>Tente outras datas ou fale com a nossa equipe: muitas vezes conseguimos encaixar a sua estadia.</p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button className="btn btn--primary" onClick={() => A.go(hashFor.results(hood))}>Ver todos os apartamentos</button>
                    <button className="btn btn--wa-outline" onClick={() => A.openWa(`Olá! Procuro um apartamento de ${fmtDate(A.checkin)} a ${fmtDate(A.checkout)} para ${plural(A.guests, 'hóspede')}. Vocês têm disponibilidade?`)}>Perguntar no WhatsApp</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="res-count">
                <span>{dateSearch ? plural(list.length, 'apartamento disponível', 'apartamentos disponíveis') + ' nas suas datas' : plural(list.length, 'apartamento')}</span>
              </div>
              <div className="grid">
                {list.map((c, i) => <AptCard key={c.id} m={c} delay={(i % 3) * 0.08} />)}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
