import { useMemo, useState } from 'react'
import { Cabecalho } from '../componentes/estrutura'
import { Cartao, Data, Escolha, Interruptor, Numero as CampoNumero, Texto } from '../componentes/campos'
import { useColeccao, useLinhaUnica } from '../lib/dados'
import { anoDe, hoje, mesPorExtenso, primeiroDoMes, somarMeses } from '../lib/datas'
import { ESTADOS_OKR, type Linha } from '../lib/tipos'

type Aba = 'mes' | 'ciclo' | 'ano'

/** Mês, ciclo de 12 semanas e ano — os três horizontes do meio. */
export default function Ciclos() {
  const [aba, setAba] = useState<Aba>('mes')
  return (
    <>
      <Cabecalho titulo="Ciclos" />
      <main className="conteudo">
        <div className="abas">
          <button className={aba === 'mes' ? 'activa' : ''} onClick={() => setAba('mes')}>Mês</button>
          <button className={aba === 'ciclo' ? 'activa' : ''} onClick={() => setAba('ciclo')}>12 semanas</button>
          <button className={aba === 'ano' ? 'activa' : ''} onClick={() => setAba('ano')}>Ano</button>
        </div>
        {aba === 'mes' && <Mes />}
        {aba === 'ciclo' && <DozeSemanas />}
        {aba === 'ano' && <Ano />}
      </main>
    </>
  )
}

// --- Mês -------------------------------------------------------------------

interface Mensal extends Linha {
  mes: string
  projecto: string | null
  recusei: string | null
  contas: boolean
  facturas: boolean
  indicadores: boolean
  pagamentos: boolean
  activos: string | null
  passivos: string | null
  licao: string | null
}

function Mes() {
  const [mes, setMes] = useState(primeiroDoMes(hoje()))
  const { valor, guardar } = useLinhaUnica<Mensal>('mensal', { mes }, {
    contas: false, facturas: false, indicadores: false, pagamentos: false,
  })

  return (
    <>
      <div className="selector-data">
        <button type="button" aria-label="Mês anterior" onClick={() => setMes(somarMeses(mes, -1))}>‹</button>
        <div style={{ flex: 1, textAlign: 'center', fontWeight: 600 }}>{mesPorExtenso(mes)}</div>
        <button type="button" aria-label="Mês seguinte" onClick={() => setMes(somarMeses(mes, 1))}>›</button>
      </div>

      <Cartao titulo="Projecto estruturante" nota="Além do corrente, um só projecto que muda alguma coisa.">
        <Texto valor={valor.projecto} aoGuardar={(v) => guardar({ projecto: v })} linhas={2} />
        <Texto
          etiqueta="O que recusei para o fazer"
          valor={valor.recusei}
          aoGuardar={(v) => guardar({ recusei: v })}
          linhas={2}
        />
      </Cartao>

      <Cartao titulo="Fecho mensal" nota="Ritmo fixo, mesmo dia.">
        <div className="grelha-interruptores">
          <Interruptor texto="Contas" pequeno ligado={valor.contas} aoMudar={(v) => guardar({ contas: v })} />
          <Interruptor texto="Facturas" pequeno ligado={valor.facturas} aoMudar={(v) => guardar({ facturas: v })} />
          <Interruptor texto="Indicadores" pequeno ligado={valor.indicadores} aoMudar={(v) => guardar({ indicadores: v })} />
          <Interruptor texto="Pagamentos" pequeno ligado={valor.pagamentos} aoMudar={(v) => guardar({ pagamentos: v })} />
        </div>
      </Cartao>

      <Cartao titulo="Balanço pessoal" nota="Activos e passivos por área. Um sócio errado é passivo.">
        <Texto etiqueta="Activos que ganhei" valor={valor.activos} aoGuardar={(v) => guardar({ activos: v })} linhas={3} />
        <Texto etiqueta="Passivos que criei" valor={valor.passivos} aoGuardar={(v) => guardar({ passivos: v })} linhas={3} />
      </Cartao>

      <Cartao titulo="O que este mês ensinou">
        <Texto valor={valor.licao} aoGuardar={(v) => guardar({ licao: v })} linhas={3} />
      </Cartao>
    </>
  )
}

// --- 12 Week Year ----------------------------------------------------------

interface Ciclo extends Linha {
  nome: string
  comeca: string | null
  acaba: string | null
  meta_1: string | null
  meta_2: string | null
  meta_3: string | null
}

interface CicloSemana extends Linha {
  ciclo_id: string
  semana: number
  accoes_previstas: number
  accoes_feitas: number
}

function DozeSemanas() {
  const ciclos = useColeccao<Ciclo>('ciclos', [], { ordenar: { coluna: 'nome' } })
  const [aberto, setAberto] = useState<string | null>(null)

  const criar = () => {
    const n = ciclos.linhas.length + 1
    const novo = ciclos.guardar({ nome: `C${n}`, comeca: hoje(), acaba: null })
    setAberto(novo.id)
  }

  return (
    <>
      <Cartao titulo="Ciclos de 12 semanas" nota="Duas metas por ciclo, três no máximo. A pontuação é da execução, não do resultado.">
        {ciclos.linhas.length === 0 && <p className="vazio">Ainda sem ciclos.</p>}
        <div className="lista">
          {ciclos.linhas.map((c) => (
            <div key={c.id} className="item" onClick={() => setAberto(aberto === c.id ? null : c.id)}>
              <span className="ordem">{c.nome}</span>
              <span className="corpo">
                <span className="titulo">{c.meta_1 || 'sem meta escrita'}</span>
                <span className="meta">{c.comeca ?? '—'} → {c.acaba ?? '—'}</span>
              </span>
              <span style={{ color: 'var(--texto-ténue)' }}>{aberto === c.id ? '▾' : '▸'}</span>
            </div>
          ))}
        </div>
        <button className="accao" onClick={criar}>Novo ciclo</button>
      </Cartao>

      {aberto && <DetalheCiclo ciclo={ciclos.linhas.find((c) => c.id === aberto)!} coleccao={ciclos} />}
    </>
  )
}

function DetalheCiclo({
  ciclo, coleccao,
}: { ciclo: Ciclo; coleccao: ReturnType<typeof useColeccao<Ciclo>> }) {
  const semanas = useColeccao<CicloSemana>(
    'ciclo_semanas',
    [{ coluna: 'ciclo_id', op: 'eq', valor: ciclo.id }],
    { ordenar: { coluna: 'semana' } },
  )
  const guardar = (p: Partial<Ciclo>) =>
    coleccao.guardar({ ...ciclo, ...p } as Partial<Ciclo> & Record<string, unknown>)

  const execucao = useMemo(() => {
    const previstas = semanas.linhas.reduce((s, w) => s + w.accoes_previstas, 0)
    const feitas = semanas.linhas.reduce((s, w) => s + w.accoes_feitas, 0)
    return previstas > 0 ? Math.round((feitas / previstas) * 100) : null
  }, [semanas.linhas])

  return (
    <Cartao titulo={ciclo.nome} direita={execucao != null ? `${execucao}%` : undefined}>
      <div className="linha-campos">
        <Data etiqueta="Começa" valor={ciclo.comeca} aoGuardar={(v) => guardar({ comeca: v })} />
        <Data etiqueta="Acaba" valor={ciclo.acaba} aoGuardar={(v) => guardar({ acaba: v })} />
      </div>
      <Texto etiqueta="Meta 1" valor={ciclo.meta_1} aoGuardar={(v) => guardar({ meta_1: v })} />
      <Texto etiqueta="Meta 2" valor={ciclo.meta_2} aoGuardar={(v) => guardar({ meta_2: v })} />
      <Texto etiqueta="Meta 3 (só se for mesmo preciso)" valor={ciclo.meta_3} aoGuardar={(v) => guardar({ meta_3: v })} />

      <hr className="separador" />
      <h3>Execução semanal</h3>
      <div className="lista">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
          const w = semanas.linhas.find((s) => s.semana === n)
          const gravar = (p: Partial<CicloSemana>) =>
            semanas.guardar({
              ...(w ?? { ciclo_id: ciclo.id, semana: n, accoes_previstas: 0, accoes_feitas: 0 }),
              ...p,
            } as Partial<CicloSemana> & Record<string, unknown>)
          const pct = w && w.accoes_previstas > 0
            ? Math.round((w.accoes_feitas / w.accoes_previstas) * 100)
            : null
          return (
            <div key={n} className="item">
              <span className="ordem">{n}</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, flex: 1 }}>
                <CampoNumero
                  etiqueta="previstas"
                  passo="1"
                  valor={w?.accoes_previstas ?? null}
                  aoGuardar={(v) => gravar({ accoes_previstas: v ?? 0 })}
                />
                <CampoNumero
                  etiqueta="feitas"
                  passo="1"
                  valor={w?.accoes_feitas ?? null}
                  aoGuardar={(v) => gravar({ accoes_feitas: v ?? 0 })}
                />
              </div>
              <span
                className="ordem"
                style={{
                  width: 40, flexBasis: 40,
                  color: pct == null ? undefined : pct >= 85 ? 'var(--bom)' : 'var(--alerta)',
                }}
              >
                {pct == null ? '—' : `${pct}%`}
              </span>
            </div>
          )
        })}
      </div>
      {execucao != null && execucao < 85 && (
        <p className="nota aviso">
          Abaixo de 85% de execução, o problema não é a meta — é o número de
          acções a que te comprometeste.
        </p>
      )}
    </Cartao>
  )
}

// --- Ano -------------------------------------------------------------------

interface Anual extends Linha {
  ano: number
  tema: string | null
  p1_bem: string | null
  p1_mal: string | null
  p1_construir: string | null
  pm_falhou: string | null
  pm_porque: string | null
  pm_sinal: string | null
  pm_faco: string | null
}

interface Okr extends Linha {
  ano: number
  objectivo: string
  kr_1: string | null
  kr_2: string | null
  kr_3: string | null
  estado: string | null
}

function Ano() {
  const [ano, setAno] = useState(anoDe(hoje()))
  const { valor, guardar } = useLinhaUnica<Anual>('anual', { ano })
  const okrs = useColeccao<Okr>('okrs', [{ coluna: 'ano', op: 'eq', valor: ano }], {
    ordenar: { coluna: 'created_at' },
  })
  const [novo, setNovo] = useState('')

  return (
    <>
      <div className="selector-data">
        <button type="button" aria-label="Ano anterior" onClick={() => setAno(ano - 1)}>‹</button>
        <div style={{ flex: 1, textAlign: 'center', fontWeight: 600 }}>{ano}</div>
        <button type="button" aria-label="Ano seguinte" onClick={() => setAno(ano + 1)}>›</button>
      </div>

      <Cartao titulo="Tema do ano" nota="Uma direcção em vez de resoluções — sobrevive ao falhanço de metas.">
        <Texto valor={valor.tema} aoGuardar={(v) => guardar({ tema: v })} dica="Uma expressão curta. Só uma." />
      </Cartao>

      <Cartao titulo="As 3 perguntas" nota="Parte 1: olhar para trás. Vinte minutos, sem preparação.">
        <Texto etiqueta="O que correu bem" valor={valor.p1_bem} aoGuardar={(v) => guardar({ p1_bem: v })} linhas={3} />
        <Texto etiqueta="O que não correu" valor={valor.p1_mal} aoGuardar={(v) => guardar({ p1_mal: v })} linhas={3} />
        <Texto etiqueta="O que estou a construir" valor={valor.p1_construir} aoGuardar={(v) => guardar({ p1_construir: v })} linhas={3} />
      </Cartao>

      <Cartao titulo="Pre-mortem" nota="Escrito antes de o ano começar, e nunca no mesmo dia das 3 perguntas.">
        <Texto etiqueta="O que falhou" valor={valor.pm_falhou} aoGuardar={(v) => guardar({ pm_falhou: v })} linhas={2} />
        <Texto etiqueta="Porquê" valor={valor.pm_porque} aoGuardar={(v) => guardar({ pm_porque: v })} linhas={2} />
        <Texto etiqueta="Sinal precoce ignorado" valor={valor.pm_sinal} aoGuardar={(v) => guardar({ pm_sinal: v })} linhas={2} />
        <Texto etiqueta="O que faço já" valor={valor.pm_faco} aoGuardar={(v) => guardar({ pm_faco: v })} linhas={2} />
      </Cartao>

      <Cartao
        titulo="OKRs"
        direita={`${okrs.linhas.length}`}
        nota="Três a cinco por ano. Os resultados-chave têm de ser verificáveis por alguém que não sejas tu."
      >
        {okrs.linhas.map((o) => {
          const gravar = (p: Partial<Okr>) =>
            okrs.guardar({ ...o, ...p } as Partial<Okr> & Record<string, unknown>)
          return (
            <div key={o.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <strong style={{ flex: 1 }}>{o.objectivo}</strong>
                <button className="apagar" aria-label="Apagar" onClick={() => okrs.apagar(o.id)}>×</button>
              </div>
              <Texto etiqueta="KR 1" valor={o.kr_1} aoGuardar={(v) => gravar({ kr_1: v })} />
              <Texto etiqueta="KR 2" valor={o.kr_2} aoGuardar={(v) => gravar({ kr_2: v })} />
              <Texto etiqueta="KR 3" valor={o.kr_3} aoGuardar={(v) => gravar({ kr_3: v })} />
              <Escolha
                opcoes={ESTADOS_OKR}
                valor={o.estado as (typeof ESTADOS_OKR)[number] | null}
                aoMudar={(v) => gravar({ estado: v })}
              />
              <hr className="separador" />
            </div>
          )
        })}
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="campo" style={{ flex: 1 }}>
            <input
              type="text"
              value={novo}
              placeholder="Novo objectivo"
              onChange={(e) => setNovo(e.target.value)}
            />
          </div>
          <button
            className="accao"
            disabled={!novo.trim()}
            onClick={() => {
              okrs.guardar({ ano, objectivo: novo.trim(), estado: 'Por começar' })
              setNovo('')
            }}
          >
            +
          </button>
        </div>
        {okrs.linhas.length > 5 && (
          <p className="nota aviso">Mais de cinco objectivos por ano deixa de ser prioridade.</p>
        )}
      </Cartao>
    </>
  )
}
