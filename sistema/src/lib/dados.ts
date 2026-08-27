import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from './supabase'
import { cacheEscrever, cacheLer } from './local'
import { useSinc } from './sinc'
import { useSessao } from './sessao'
import { CONFLITO, SEM_ID, type Linha, type Tabela } from './tipos'

export interface Filtro {
  coluna: string
  op: 'eq' | 'gte' | 'lte' | 'in'
  valor: unknown
}

interface Opcoes {
  ordenar?: { coluna: string; ascendente?: boolean }
  /** Falso enquanto faltar o que filtrar (ex.: um id que ainda não chegou). */
  activo?: boolean
}

export interface Coleccao<T> {
  linhas: T[]
  aCarregar: boolean
  /** Verdadeiro quando o que está no ecrã veio do cache e não do servidor. */
  doCache: boolean
  guardar: (linha: Partial<T> & Record<string, unknown>) => T
  apagar: (id: string) => void
  recarregar: () => void
}

/**
 * Uma lista de linhas de uma tabela.
 *
 * Lê do servidor, guarda o resultado em cache e, se o servidor não responder,
 * mostra o cache. As escritas aplicam-se já no ecrã e seguem pela fila —
 * escrever nunca espera pela rede.
 */
export function useColeccao<T extends Linha>(
  tabela: Tabela,
  filtros: Filtro[],
  opcoes: Opcoes = {},
): Coleccao<T> {
  const { utilizador } = useSessao()
  const { registar, versao } = useSinc()
  const activo = opcoes.activo !== false && Boolean(utilizador)

  const chaveFiltros = JSON.stringify(filtros)
  const chaveOrdem = JSON.stringify(opcoes.ordenar ?? null)
  const chaveCache = `${tabela}|${utilizador?.id ?? '-'}|${chaveFiltros}|${chaveOrdem}`

  const [linhas, setLinhas] = useState<T[]>(() => cacheLer<T[]>(chaveCache) ?? [])
  const [aCarregar, setACarregar] = useState(activo)
  const [doCache, setDoCache] = useState(false)
  const [manual, setManual] = useState(0)

  useEffect(() => {
    if (!activo) {
      setACarregar(false)
      return
    }
    let vivo = true
    const guardados = cacheLer<T[]>(chaveCache)
    if (guardados) setLinhas(guardados)
    setACarregar(true)

    void (async () => {
      let q = supabase.from(tabela).select('*')
      for (const f of JSON.parse(chaveFiltros) as Filtro[]) {
        if (f.op === 'in') q = q.in(f.coluna, f.valor as string[])
        else if (f.op === 'gte') q = q.gte(f.coluna, f.valor as string)
        else if (f.op === 'lte') q = q.lte(f.coluna, f.valor as string)
        else q = q.eq(f.coluna, f.valor as string)
      }
      const ordem = JSON.parse(chaveOrdem) as Opcoes['ordenar']
      if (ordem) q = q.order(ordem.coluna, { ascending: ordem.ascendente !== false })

      const { data, error } = await q
      if (!vivo) return
      if (error || !data) {
        // Fica o que estava: offline vale mais um ecrã antigo do que um vazio.
        setDoCache(Boolean(guardados))
      } else {
        setLinhas(data as T[])
        setDoCache(false)
        cacheEscrever(chaveCache, data)
      }
      setACarregar(false)
    })()

    return () => {
      vivo = false
    }
  }, [tabela, chaveFiltros, chaveOrdem, chaveCache, activo, versao, manual])

  const escreverLocal = useCallback(
    (proximas: T[]) => {
      setLinhas(proximas)
      cacheEscrever(chaveCache, proximas)
    },
    [chaveCache],
  )

  const linhasRef = useRef(linhas)
  linhasRef.current = linhas

  const guardar = useCallback(
    (parcial: Partial<T> & Record<string, unknown>): T => {
      if (!utilizador) throw new Error('Sem sessão')
      const existentes = linhasRef.current
      const id = (parcial.id as string) ?? crypto.randomUUID()
      const anterior = existentes.find((l) => l.id === id)
      const linha = {
        ...(anterior ?? {}),
        ...parcial,
        user_id: utilizador.id,
        ...(SEM_ID.includes(tabela) ? {} : { id }),
      } as T

      escreverLocal(anterior ? existentes.map((l) => (l.id === id ? linha : l)) : [...existentes, linha])
      registar({ tabela, tipo: 'guardar', linha, conflito: CONFLITO[tabela] })
      return linha
    },
    [utilizador, tabela, escreverLocal, registar],
  )

  const apagar = useCallback(
    (id: string) => {
      escreverLocal(linhasRef.current.filter((l) => l.id !== id))
      registar({ tabela, tipo: 'apagar', linha: { id } })
    },
    [tabela, escreverLocal, registar],
  )

  return {
    linhas,
    aCarregar,
    doCache,
    guardar,
    apagar,
    recarregar: () => setManual((n) => n + 1),
  }
}

export interface LinhaUnica<T> {
  valor: T
  existe: boolean
  aCarregar: boolean
  guardar: (parcial: Partial<T>) => void
}

/**
 * A linha única de um dia, de uma semana, de um mês ou de um ano.
 * Se ainda não existir, trabalha-se sobre um rascunho local com o mesmo
 * aspecto — quem escreve não tem de saber se a linha já lá estava.
 */
export function useLinhaUnica<T extends Linha>(
  tabela: Tabela,
  chave: Record<string, unknown>,
  omissoes: Record<string, unknown> = {},
  activo = true,
): LinhaUnica<T> {
  const filtros = useMemo<Filtro[]>(
    () => Object.entries(chave).map(([coluna, valor]) => ({ coluna, op: 'eq', valor })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(chave)],
  )
  const col = useColeccao<T>(tabela, filtros, { activo })
  const existente = col.linhas[0]

  // Antes de a linha existir no servidor, o id tem de ser o mesmo entre escritas,
  // senão cada tecla criava uma linha nova.
  const idRascunho = useRef<string>(crypto.randomUUID())

  const valor = useMemo(
    () => ({ ...omissoes, ...chave, ...(existente ?? { id: idRascunho.current }) }) as T,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(omissoes), JSON.stringify(chave), existente],
  )

  const guardar = useCallback(
    (parcial: Partial<T>) => {
      col.guardar({ ...valor, ...parcial } as Partial<T> & Record<string, unknown>)
    },
    [col, valor],
  )

  return { valor, existe: Boolean(existente), aCarregar: col.aCarregar, guardar }
}
