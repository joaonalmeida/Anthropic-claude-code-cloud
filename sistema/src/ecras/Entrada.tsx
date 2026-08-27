import { useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Entrada por email. O Supabase manda uma ligação e, se o modelo de email
 * tiver {{ .Token }}, também um código de seis dígitos. As duas vias funcionam:
 * a ligação é mais rápida no computador, o código evita sair da app no telemóvel.
 */
export default function Entrada() {
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [fase, setFase] = useState<'email' | 'codigo'>('email')
  const [aEnviar, setAEnviar] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const pedir = async () => {
    setErro(null)
    setAEnviar(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: window.location.origin },
    })
    setAEnviar(false)
    if (error) setErro(error.message)
    else setFase('codigo')
  }

  const confirmar = async () => {
    setErro(null)
    setAEnviar(true)
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: codigo.trim(),
      type: 'email',
    })
    setAEnviar(false)
    if (error) setErro(error.message)
  }

  return (
    <div className="entrada">
      <div className="caixa">
        <div className="marca">
          <span className="titulo">Sistema</span>
          <p className="nota">
            Registos, ciclos e referências. Cada registo tem data e acumula —
            nada se escreve por cima.
          </p>
        </div>

        {fase === 'email' ? (
          <>
            <div className="campo">
              <label>Email</label>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                value={email}
                placeholder="tu@exemplo.pt"
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && email.includes('@') && void pedir()}
              />
            </div>
            <button
              className="accao"
              disabled={aEnviar || !email.includes('@')}
              onClick={() => void pedir()}
            >
              {aEnviar ? 'A enviar…' : 'Entrar'}
            </button>
          </>
        ) : (
          <>
            <p className="nota">
              Enviámos um email para <strong>{email}</strong>. Abre a ligação,
              ou escreve aqui o código.
            </p>
            <div className="campo">
              <label>Código</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={codigo}
                placeholder="000000"
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 8))}
                onKeyDown={(e) => e.key === 'Enter' && codigo.length >= 6 && void confirmar()}
              />
            </div>
            <button
              className="accao"
              disabled={aEnviar || codigo.length < 6}
              onClick={() => void confirmar()}
            >
              {aEnviar ? 'A confirmar…' : 'Confirmar'}
            </button>
            <button className="discreto" onClick={() => { setFase('email'); setCodigo(''); setErro(null) }}>
              Mudar de email
            </button>
          </>
        )}

        {erro && <p className="nota aviso">{erro}</p>}
      </div>
    </div>
  )
}
