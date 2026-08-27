import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useColeccao } from './dados'
import { useSessao } from './sessao'
import { AREAS_INICIAIS, type Area } from './tipos'

/**
 * As áreas são a fonte para todo o sistema. Ficam num contexto porque
 * quase todos os ecrãs precisam delas e não vale a pena ir buscá-las a cada um.
 */
interface Estado {
  areas: Area[]
  porId: (id: string | null | undefined) => Area | undefined
  nome: (id: string | null | undefined) => string
  guardar: (a: Partial<Area> & Record<string, unknown>) => void
  apagar: (id: string) => void
  aCarregar: boolean
}

const Contexto = createContext<Estado | null>(null)

export function ProvedorAreas({ children }: { children: ReactNode }) {
  const { utilizador } = useSessao()
  const col = useColeccao<Area>('areas', [{ coluna: 'arquivada', op: 'eq', valor: false }], {
    ordenar: { coluna: 'ordem' },
  })
  const semeado = useRef(false)

  // Primeira entrada: escrevem-se as seis áreas de partida para haver
  // por onde começar. Os nomes mudam-se no ecrã Áreas.
  useEffect(() => {
    if (semeado.current || !utilizador || col.aCarregar || col.linhas.length > 0) return
    semeado.current = true
    AREAS_INICIAIS.forEach((nome, i) => col.guardar({ nome, ordem: i, arquivada: false }))
  }, [utilizador, col])

  const valor = useMemo<Estado>(() => {
    const mapa = new Map(col.linhas.map((a) => [a.id, a]))
    return {
      areas: col.linhas,
      porId: (id) => (id ? mapa.get(id) : undefined),
      nome: (id) => (id ? (mapa.get(id)?.nome ?? '—') : '—'),
      guardar: col.guardar,
      apagar: col.apagar,
      aCarregar: col.aCarregar,
    }
  }, [col])

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useAreas(): Estado {
  const c = useContext(Contexto)
  if (!c) throw new Error('useAreas precisa do ProvedorAreas')
  return c
}
