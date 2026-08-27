/** Sem chaves do Supabase não há aplicação — mais vale dizer o que falta. */
export default function PorConfigurar() {
  return (
    <div className="entrada">
      <div className="caixa">
        <div className="marca">
          <span className="titulo">Sistema</span>
          <p className="nota">Falta ligar ao Supabase.</p>
        </div>
        <p className="nota aviso">
          Definir <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> —
          em <code>.env.local</code> para desenvolvimento, ou nas Environment
          Variables da Vercel. Depois de as pôr na Vercel é preciso um novo deploy:
          as variáveis entram no build.
        </p>
        <p className="nota">
          Os passos todos, incluindo o SQL a correr uma vez, estão no README.
        </p>
      </div>
    </div>
  )
}
