import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react'
import { supabase } from './supabase'
import { filaJuntar, filaLer, filaEscrever, type Operacao } from './local'

/**
 * O motor de sincronização. Escoa a fila de escrita por ordem sempre que
 * houver rede, e diz ao resto da aplicação quantas escritas estão à espera.
 */

interface Estado {
  online: boolean
  pendentes: number
  aEscoar: boolean
  /** Sobe de cada vez que a fila fica vazia — as listas voltam a ler do servidor. */
  versao: number
  erro: string | null
  registar: (op: Omit<Operacao, 'op' | 'em'>) => void
  escoar: () => void
}

const Contexto = createContext<Estado | null>(null)

/** Um erro sem código vem da rede (o pedido nem chegou) e vale a pena repetir. */
const transitorio = (erro: { code?: string; message?: string } | null): boolean =>
  !erro?.code || erro.code === '' || erro.code === 'PGRST301'

export function ProvedorSinc({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(() => navigator.onLine)
  const [pendentes, setPendentes] = useState(() => filaLer().length)
  const [aEscoar, setAEscoar] = useState(false)
  const [versao, setVersao] = useState(0)
  const [erro, setErro] = useState<string | null>(null)
  const aCorrer = useRef(false)

  const escoar = useCallback(async () => {
    if (aCorrer.current || !navigator.onLine) return
    let fila = filaLer()
    if (fila.length === 0) return

    aCorrer.current = true
    setAEscoar(true)
    let falhouRede = false
    const rejeitadas: string[] = []

    while (fila.length > 0) {
      const op = fila[0]
      const { tabela, tipo, linha, conflito } = op
      const { error } =
        tipo === 'apagar'
          ? await supabase.from(tabela).delete().eq('id', linha.id as string)
          : await supabase.from(tabela).upsert(linha, conflito ? { onConflict: conflito } : undefined)

      if (!error) {
        fila = filaLer().filter((o) => o.op !== op.op)
        filaEscrever(fila)
        continue
      }
      if (transitorio(error)) {
        // Sem rede (ou sessão a renovar): deixa-se a fila como está e tenta-se depois.
        falhouRede = true
        break
      }
      // O servidor recusou mesmo. Repetir daria o mesmo erro e travava tudo o resto.
      rejeitadas.push(`${tabela}: ${error.message}`)
      fila = filaLer().filter((o) => o.op !== op.op)
      filaEscrever(fila)
    }

    aCorrer.current = false
    setAEscoar(false)
    setPendentes(fila.length)
    setErro(rejeitadas.length ? rejeitadas[0] : null)
    if (fila.length === 0 && !falhouRede) setVersao((v) => v + 1)
  }, [])

  const registar = useCallback(
    (op: Omit<Operacao, 'op' | 'em'>) => {
      filaJuntar({ ...op, op: crypto.randomUUID(), em: Date.now() })
      setPendentes(filaLer().length)
      void escoar()
    },
    [escoar],
  )

  useEffect(() => {
    const subiu = () => {
      setOnline(true)
      void escoar()
    }
    const caiu = () => setOnline(false)
    window.addEventListener('online', subiu)
    window.addEventListener('offline', caiu)
    void escoar()
    // Rede que volta sem disparar o evento (acontece em iOS): tenta-se de minuto a minuto.
    const t = setInterval(() => void escoar(), 60_000)
    return () => {
      window.removeEventListener('online', subiu)
      window.removeEventListener('offline', caiu)
      clearInterval(t)
    }
  }, [escoar])

  const valor = useMemo<Estado>(
    () => ({ online, pendentes, aEscoar, versao, erro, registar, escoar: () => void escoar() }),
    [online, pendentes, aEscoar, versao, erro, registar, escoar],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useSinc(): Estado {
  const c = useContext(Contexto)
  if (!c) throw new Error('useSinc precisa do ProvedorSinc')
  return c
}
