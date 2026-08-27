import { useEffect, useState, type ReactNode } from 'react'
import { useAreas } from '../lib/areas'

/**
 * Campos que guardam ao sair (blur), não a cada tecla: uma escrita por
 * pensamento acabado em vez de uma por letra. Interruptores e escolhas
 * guardam já, porque aí o toque é a decisão.
 */

interface TextoProps {
  etiqueta?: string
  valor: string | null | undefined
  aoGuardar: (v: string) => void
  dica?: string
  linhas?: number
}

export function Texto({ etiqueta, valor, aoGuardar, dica, linhas }: TextoProps) {
  const [rascunho, setRascunho] = useState(valor ?? '')
  const [aEditar, setAEditar] = useState(false)

  // Enquanto se escreve não se mexe no que está no campo; fora disso segue o servidor.
  useEffect(() => {
    if (!aEditar) setRascunho(valor ?? '')
  }, [valor, aEditar])

  const largar = () => {
    setAEditar(false)
    if ((valor ?? '') !== rascunho) aoGuardar(rascunho)
  }

  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      {linhas ? (
        <textarea
          rows={linhas}
          value={rascunho}
          placeholder={dica}
          onChange={(e) => setRascunho(e.target.value)}
          onFocus={() => setAEditar(true)}
          onBlur={largar}
        />
      ) : (
        <input
          type="text"
          value={rascunho}
          placeholder={dica}
          onChange={(e) => setRascunho(e.target.value)}
          onFocus={() => setAEditar(true)}
          onBlur={largar}
        />
      )}
    </div>
  )
}

interface NumeroProps {
  etiqueta?: string
  valor: number | null | undefined
  aoGuardar: (v: number | null) => void
  dica?: string
  passo?: string
}

export function Numero({ etiqueta, valor, aoGuardar, dica, passo = '0.5' }: NumeroProps) {
  const [rascunho, setRascunho] = useState(valor == null ? '' : String(valor))
  const [aEditar, setAEditar] = useState(false)

  useEffect(() => {
    if (!aEditar) setRascunho(valor == null ? '' : String(valor))
  }, [valor, aEditar])

  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      <input
        type="number"
        inputMode="decimal"
        step={passo}
        value={rascunho}
        placeholder={dica}
        onChange={(e) => setRascunho(e.target.value)}
        onFocus={() => setAEditar(true)}
        onBlur={() => {
          setAEditar(false)
          const n = rascunho.trim() === '' ? null : Number(rascunho)
          const limpo = n != null && Number.isFinite(n) ? n : null
          if (limpo !== (valor ?? null)) aoGuardar(limpo)
        }}
      />
    </div>
  )
}

export function Data({
  etiqueta, valor, aoGuardar,
}: { etiqueta?: string; valor: string | null | undefined; aoGuardar: (v: string | null) => void }) {
  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      <input
        type="date"
        value={valor ?? ''}
        onChange={(e) => aoGuardar(e.target.value || null)}
      />
    </div>
  )
}

export function Interruptor({
  texto, ligado, aoMudar, pequeno,
}: { texto: string; ligado: boolean; aoMudar: (v: boolean) => void; pequeno?: boolean }) {
  return (
    <div
      className={`interruptor${ligado ? ' ligado' : ''}${pequeno ? ' pequeno' : ''}`}
      role="checkbox"
      aria-checked={ligado}
      tabIndex={0}
      onClick={() => aoMudar(!ligado)}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          aoMudar(!ligado)
        }
      }}
    >
      <span className="caixa">{ligado ? '✓' : ''}</span>
      <span className="texto">{texto}</span>
    </div>
  )
}

export function Escolha<T extends string>({
  etiqueta, opcoes, valor, aoMudar, permiteVazio = true,
}: {
  etiqueta?: string
  opcoes: readonly T[]
  valor: T | null | undefined
  aoMudar: (v: T | null) => void
  permiteVazio?: boolean
}) {
  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      <div className="escolhas">
        {opcoes.map((o) => (
          <button
            key={o}
            type="button"
            className={valor === o ? 'activa' : ''}
            onClick={() => aoMudar(valor === o && permiteVazio ? null : o)}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

/** O selector de área — verde em todo o lado, porque vem sempre do mesmo sítio. */
export function SelectorArea({
  etiqueta = 'Área', valor, aoMudar,
}: { etiqueta?: string; valor: string | null | undefined; aoMudar: (v: string | null) => void }) {
  const { areas } = useAreas()
  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      <select value={valor ?? ''} onChange={(e) => aoMudar(e.target.value || null)}>
        <option value="">— sem área —</option>
        {areas.map((a) => (
          <option key={a.id} value={a.id}>{a.nome}</option>
        ))}
      </select>
    </div>
  )
}

export function Escala({
  etiqueta, min, max, valor, aoMudar, extremos,
}: {
  etiqueta?: string
  min: number
  max: number
  valor: number | null | undefined
  aoMudar: (v: number | null) => void
  extremos?: [string, string]
}) {
  const valores = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  return (
    <div className="campo">
      {etiqueta && <label>{etiqueta}</label>}
      <div className="escala">
        <div
          className="botoes"
          style={{ gridTemplateColumns: `repeat(${valores.length}, 1fr)` }}
        >
          {valores.map((v) => {
            const activa = valor === v
            const tom = min < 0 ? (v < 0 ? ' mau' : v > 0 ? ' bom' : '') : v >= (max + min) / 2 ? ' bom' : ' mau'
            return (
              <button
                key={v}
                type="button"
                className={activa ? `activa${tom}` : ''}
                onClick={() => aoMudar(activa ? null : v)}
              >
                {v > 0 && min < 0 ? `+${v}` : v}
              </button>
            )
          })}
        </div>
        {extremos && (
          <div className="extremos"><span>{extremos[0]}</span><span>{extremos[1]}</span></div>
        )}
      </div>
    </div>
  )
}

export function Cartao({
  titulo, direita, nota, children,
}: { titulo?: string; direita?: ReactNode; nota?: string; children: ReactNode }) {
  return (
    <section className="cartao">
      {(titulo || direita) && (
        <header>
          {titulo && <h2>{titulo}</h2>}
          {direita && <span className="direita">{direita}</span>}
        </header>
      )}
      {nota && <p className="nota">{nota}</p>}
      {children}
    </section>
  )
}
