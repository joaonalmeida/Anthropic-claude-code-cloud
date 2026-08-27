import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Sem as duas variáveis não há para onde ligar — o ecrã de arranque explica o que falta. */
export const configurado = Boolean(url && chave)

export const supabase = createClient(url ?? 'https://sem-projecto.supabase.co', chave ?? 'sem-chave', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // A ligação do email traz a sessão no URL — é preciso lê-la ao arrancar.
    detectSessionInUrl: true,
  },
})
