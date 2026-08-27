import {
  createContext, useContext, useEffect, useMemo, useState, type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { limparTudo } from './local'

interface Estado {
  sessao: Session | null
  utilizador: User | null
  aCarregar: boolean
  sair: () => Promise<void>
}

const Contexto = createContext<Estado | null>(null)

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [aCarregar, setACarregar] = useState(true)

  useEffect(() => {
    let vivo = true
    void supabase.auth.getSession().then(({ data }) => {
      if (!vivo) return
      setSessao(data.session)
      setACarregar(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSessao(s)
      setACarregar(false)
    })
    return () => {
      vivo = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const valor = useMemo<Estado>(
    () => ({
      sessao,
      utilizador: sessao?.user ?? null,
      aCarregar,
      sair: async () => {
        await supabase.auth.signOut()
        // O cache é do dono da sessão e sai com ela.
        limparTudo()
      },
    }),
    [sessao, aCarregar],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useSessao(): Estado {
  const c = useContext(Contexto)
  if (!c) throw new Error('useSessao precisa do ProvedorSessao')
  return c
}
