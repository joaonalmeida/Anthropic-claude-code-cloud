import type { ReactNode } from 'react'
import { useSinc } from '../lib/sinc'
import { useSessao } from '../lib/sessao'
import { somarDias } from '../lib/datas'

export function EstadoSinc() {
  const { online, pendentes, aEscoar } = useSinc()
  const classe = !online ? 'offline' : pendentes > 0 ? 'pendente' : ''
  const texto = !online
    ? pendentes > 0 ? `sem rede · ${pendentes} por enviar` : 'sem rede'
    : aEscoar ? 'a sincronizar…'
    : pendentes > 0 ? `${pendentes} por enviar`
    : 'sincronizado'
  return (
    <span className={`estado-sinc ${classe}`}>
      <span className="ponto" />
      {texto}
    </span>
  )
}

export function Cabecalho({ titulo, sub }: { titulo: string; sub?: ReactNode }) {
  return (
    <header className="cabecalho">
      <h1>{titulo}</h1>
      {sub && <span className="sub">{sub}</span>}
      <span style={{ marginLeft: 'auto' }}><EstadoSinc /></span>
    </header>
  )
}

/** Um dia de cada vez, com as setas onde o polegar chega. */
export function SelectorData({
  valor, aoMudar, passo = 1,
}: { valor: string; aoMudar: (v: string) => void; passo?: number }) {
  return (
    <div className="selector-data">
      <button type="button" aria-label="Anterior" onClick={() => aoMudar(somarDias(valor, -passo))}>‹</button>
      <div className="campo" style={{ flex: 1 }}>
        <input type="date" value={valor} onChange={(e) => e.target.value && aoMudar(e.target.value)} />
      </div>
      <button type="button" aria-label="Seguinte" onClick={() => aoMudar(somarDias(valor, passo))}>›</button>
    </div>
  )
}

export function BotaoSair() {
  const { sair, utilizador } = useSessao()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <span className="nota" style={{ flex: 1, minWidth: 0, wordBreak: 'break-all' }}>
        {utilizador?.email}
      </span>
      <button className="discreto" onClick={() => void sair()}>Sair</button>
    </div>
  )
}
