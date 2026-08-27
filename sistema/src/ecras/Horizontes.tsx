import { useMemo, useState } from 'react'
import { Cabecalho, BotaoSair } from '../componentes/estrutura'
import { Cartao, Data, Escolha, Interruptor, Texto } from '../componentes/campos'
import { useColeccao, useLinhaUnica } from '../lib/dados'
import { useAreas } from '../lib/areas'
import { anoDe, curta, deIso, diasEntre, hoje } from '../lib/datas'
import { DOMINIOS_RODA, type Area, type Linha } from '../lib/tipos'
import { ESTADOS_TECNICA, HORIZONTES, TECNICAS, type EstadoTecnica } from '../dados/catalogo'

type Aba = 'areas' | 'decada' | 'vida' | 'catalogo'

/** Áreas, década, vida em semanas e catálogo — o que muda raramente. */
export default function Horizontes() {
  const [aba, setAba] = useState<Aba>('areas')
  return (
    <>
      <Cabecalho titulo="Longo prazo" />
      <main className="conteudo">
        <div className="abas">
          <button className={aba === 'areas' ? 'activa' : ''} onClick={() => setAba('areas')}>Áreas</button>
          <button className={aba === 'decada' ? 'activa' : ''} onClick={() => setAba('decada')}>Década</button>
          <button className={aba === 'vida' ? 'activa' : ''} onClick={() => setAba('vida')}>Vida</button>
          <button className={aba === 'catalogo' ? 'activa' : ''} onClick={() => setAba('catalogo')}>Catálogo</button>
        </div>
        {aba === 'areas' && <Areas />}
        {aba === 'decada' && <Decada />}
        {aba === 'vida' && <Vida />}
        {aba === 'catalogo' && <Catalogo />}
      </main>
    </>
  )
}

// --- Áreas -----------------------------------------------------------------

interface Roda extends Linha { data_medicao: string; dominio: string; valor: number }
interface Matriz extends Linha {
  data_revisao: string
  area_id: string | null
  semana: boolean; mes: boolean; trimestre: boolean; ano: boolean; decada: boolean
}

const HORIZONTES_MATRIZ = [
  ['semana', 'Sem'], ['mes', 'Mês'], ['trimestre', 'Trim'], ['ano', 'Ano'], ['decada', 'Déc'],
] as const

function Areas() {
  const { areas, guardar } = useAreas()
  const [nova, setNova] = useState('')

  return (
    <>
      <Cartao
        titulo="As minhas áreas"
        nota="Papéis reais ('sócio', 'pai', 'proprietário') são mais operacionais do que domínios abstractos."
      >
        {areas.map((a) => (
          <div key={a.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="etiqueta-area" style={{ flex: 1 }}>{a.nome}</span>
              <button
                className="apagar"
                aria-label="Arquivar"
                title="Arquivar (os registos antigos ficam)"
                onClick={() => guardar({ ...a, arquivada: true } as Partial<Area> & Record<string, unknown>)}
              >
                ×
              </button>
            </div>
            <Texto
              etiqueta="Nome"
              valor={a.nome}
              aoGuardar={(v) => v.trim() && guardar({ ...a, nome: v.trim() } as Partial<Area> & Record<string, unknown>)}
            />
            <Texto
              etiqueta="Papel real (PARA)"
              valor={a.papel}
              aoGuardar={(v) => guardar({ ...a, papel: v } as Partial<Area> & Record<string, unknown>)}
            />
            <Texto
              etiqueta="Padrão de qualidade que me comprometo a manter"
              valor={a.padrao}
              linhas={2}
              aoGuardar={(v) => guardar({ ...a, padrao: v } as Partial<Area> & Record<string, unknown>)}
            />
            <hr className="separador" />
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="campo" style={{ flex: 1 }}>
            <input type="text" value={nova} placeholder="Nova área" onChange={(e) => setNova(e.target.value)} />
          </div>
          <button
            className="accao"
            disabled={!nova.trim()}
            onClick={() => {
              guardar({ nome: nova.trim(), ordem: areas.length, arquivada: false })
              setNova('')
            }}
          >
            +
          </button>
        </div>
        <p className="nota">Arquivar uma área não apaga os registos que lhe estavam ligados.</p>
      </Cartao>

      <RodaDaVida />
      <MatrizAreas />

      <Cartao titulo="Conta">
        <BotaoSair />
        <p className="nota">
          Sair apaga o cache local deste telemóvel. Os registos ficam no Supabase.
        </p>
      </Cartao>
    </>
  )
}

function RodaDaVida() {
  const [medicao, setMedicao] = useState(hoje())
  const col = useColeccao<Roda>('roda_vida', [{ coluna: 'data_medicao', op: 'eq', valor: medicao }])
  const historico = useColeccao<Roda>('roda_vida', [], { ordenar: { coluna: 'data_medicao', ascendente: false } })

  const valorDe = (d: string) => col.linhas.find((l) => l.dominio === d)?.valor ?? 5
  const media = col.linhas.length
    ? Math.round((col.linhas.reduce((s, l) => s + l.valor, 0) / col.linhas.length) * 10) / 10
    : null

  const datas = useMemo(
    () => [...new Set(historico.linhas.map((l) => l.data_medicao))].slice(0, 6),
    [historico.linhas],
  )

  return (
    <Cartao
      titulo="Roda da Vida"
      direita={media != null ? `média ${media}` : undefined}
      nota="Cuidado com o defeito: assume que tudo deve estar equilibrado. Às vezes a área mais baixa está baixa de propósito."
    >
      <Data etiqueta="Data da medição" valor={medicao} aoGuardar={(v) => v && setMedicao(v)} />
      <div className="roda">
        {DOMINIOS_RODA.map((d) => (
          <div key={d} className="dominio">
            <span className="nome">{d}</span>
            <input
              type="range"
              min={0}
              max={10}
              value={valorDe(d)}
              onChange={(e) => {
                const existente = col.linhas.find((l) => l.dominio === d)
                col.guardar({
                  ...(existente ?? { data_medicao: medicao, dominio: d }),
                  valor: Number(e.target.value),
                } as Partial<Roda> & Record<string, unknown>)
              }}
            />
            <span className="v">{valorDe(d)}</span>
          </div>
        ))}
      </div>
      {datas.length > 1 && (
        <p className="nota">Medições anteriores: {datas.map(curta).join(' · ')}</p>
      )}
    </Cartao>
  )
}

function MatrizAreas() {
  const { areas } = useAreas()
  const [revisao, setRevisao] = useState(hoje())
  const col = useColeccao<Matriz>('matriz', [{ coluna: 'data_revisao', op: 'eq', valor: revisao }])

  const semHorizonte = areas.filter((a) => {
    const l = col.linhas.find((m) => m.area_id === a.id)
    return !l || HORIZONTES_MATRIZ.every(([c]) => !l[c])
  })

  return (
    <Cartao
      titulo="Áreas × horizontes"
      nota="A regra é que cada área apareça pelo menos uma vez. O valor está nas células vazias."
    >
      <Data etiqueta="Feito em" valor={revisao} aoGuardar={(v) => v && setRevisao(v)} />
      <div className="lista">
        {areas.map((a) => {
          const l = col.linhas.find((m) => m.area_id === a.id)
          const gravar = (p: Partial<Matriz>) =>
            col.guardar({
              ...(l ?? {
                data_revisao: revisao, area_id: a.id,
                semana: false, mes: false, trimestre: false, ano: false, decada: false,
              }),
              ...p,
            } as Partial<Matriz> & Record<string, unknown>)
          return (
            <div key={a.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="etiqueta-area">{a.nome}</span>
              <div className="grelha-interruptores" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                {HORIZONTES_MATRIZ.map(([campo, rotulo]) => (
                  <Interruptor
                    key={campo}
                    texto={rotulo}
                    pequeno
                    ligado={Boolean(l?.[campo])}
                    aoMudar={(v) => gravar({ [campo]: v } as Partial<Matriz>)}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      {semHorizonte.length > 0 && (
        <p className="nota aviso">
          Sem horizonte nenhum: {semHorizonte.map((a) => a.nome).join(', ')}.
        </p>
      )}
    </Cartao>
  )
}

// --- Década ----------------------------------------------------------------

interface Inventario extends Linha {
  ano: number
  onde_vivi: string | null; com_quem: string | null; o_que_fiz: string | null
  corpo: string | null; dinheiro: string | null; aprendi: string | null
}
interface Resposta extends Linha { decada: number; periodo: string | null; pergunta: number; resposta: string | null }
interface Regra extends Linha { decada: number | null; licao: string | null; regra: string | null }
interface Restricao extends Linha { decada: number | null; restricao: string | null; aguenta: boolean }
interface Odyssey extends Linha { versao: number; titulo: string | null; descricao: string | null }

const PERGUNTAS = [
  'Que decisão teve o maior retorno?',
  'E o maior custo?',
  'O que fiz por inércia e não por escolha?',
  'Que pessoa perdi que não devia ter perdido?',
  'O que dizia que ia fazer todos os anos e nunca fiz?',
  'Que premissa aceitei e nunca mais questionei?',
]

function Decada() {
  const [ano, setAno] = useState(anoDe(hoje()) - 1)
  const [decada, setDecada] = useState(1)

  const inv = useLinhaUnica<Inventario>('decada_inventario', { ano })
  const respostas = useColeccao<Resposta>('decada_respostas', [{ coluna: 'decada', op: 'eq', valor: decada }])
  const regras = useColeccao<Regra>('decada_regras', [], { ordenar: { coluna: 'created_at' } })
  const restricoes = useColeccao<Restricao>('decada_restricoes', [], { ordenar: { coluna: 'created_at' } })
  const odyssey = useColeccao<Odyssey>('odyssey', [], { ordenar: { coluna: 'versao' } })

  return (
    <>
      <p className="nota aviso">
        Dois dias, não duas horas. Fora de casa. Os passos fazem-se por ordem.
      </p>

      <Cartao titulo="1 — Inventário factual" nota="Nunca de memória: a memória sozinha inventa uma narrativa demasiado limpa.">
        <div className="selector-data">
          <button type="button" aria-label="Ano anterior" onClick={() => setAno(ano - 1)}>‹</button>
          <div style={{ flex: 1, textAlign: 'center', fontWeight: 600 }}>{ano}</div>
          <button type="button" aria-label="Ano seguinte" onClick={() => setAno(ano + 1)}>›</button>
        </div>
        <Texto etiqueta="Onde vivi" valor={inv.valor.onde_vivi} aoGuardar={(v) => inv.guardar({ onde_vivi: v })} />
        <Texto etiqueta="Com quem" valor={inv.valor.com_quem} aoGuardar={(v) => inv.guardar({ com_quem: v })} />
        <Texto etiqueta="O que fiz" valor={inv.valor.o_que_fiz} aoGuardar={(v) => inv.guardar({ o_que_fiz: v })} linhas={2} />
        <Texto etiqueta="Corpo e saúde" valor={inv.valor.corpo} aoGuardar={(v) => inv.guardar({ corpo: v })} />
        <Texto etiqueta="Dinheiro" valor={inv.valor.dinheiro} aoGuardar={(v) => inv.guardar({ dinheiro: v })} />
        <Texto etiqueta="O que aprendi a fazer" valor={inv.valor.aprendi} aoGuardar={(v) => inv.guardar({ aprendi: v })} />
      </Cartao>

      <Cartao titulo="2 — As seis perguntas" nota="Por escrito, longo, fora de casa.">
        <div className="abas">
          {[1, 2, 3, 4, 5, 6].map((d) => (
            <button key={d} className={decada === d ? 'activa' : ''} onClick={() => setDecada(d)}>
              Década {d}
            </button>
          ))}
        </div>
        {PERGUNTAS.map((p, i) => {
          const n = i + 1
          const l = respostas.linhas.find((r) => r.pergunta === n)
          return (
            <Texto
              key={n}
              etiqueta={`${n}. ${p}`}
              valor={l?.resposta}
              linhas={2}
              aoGuardar={(v) =>
                respostas.guardar({
                  ...(l ?? { decada, pergunta: n }), resposta: v,
                } as Partial<Resposta> & Record<string, unknown>)
              }
            />
          )
        })}
        <p className="nota">
          Sobre a 5: se são dez anos, provavelmente não é para fazer. Sai da lista.
        </p>
      </Cartao>

      <Cartao
        titulo="3 — Regras, não lições"
        nota="'Aprendi a dizer que não' não muda nada. 'Não entro em nenhum projecto com mais de dois sócios' muda."
      >
        {regras.linhas.map((r) => (
          <div key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="apagar" aria-label="Apagar" onClick={() => regras.apagar(r.id)}>×</button>
            </div>
            <Texto
              etiqueta="A lição (inútil)"
              valor={r.licao}
              aoGuardar={(v) => regras.guardar({ ...r, licao: v } as Partial<Regra> & Record<string, unknown>)}
            />
            <Texto
              etiqueta="A regra operacional (útil)"
              valor={r.regra}
              aoGuardar={(v) => regras.guardar({ ...r, regra: v } as Partial<Regra> & Record<string, unknown>)}
            />
            <hr className="separador" />
          </div>
        ))}
        <button className="accao" onClick={() => regras.guardar({ decada, licao: null, regra: null })}>
          Nova regra
        </button>
      </Cartao>

      <Cartao titulo="4 — Definir por restrições" nota="Menos metas, mais limites.">
        {restricoes.linhas.map((r) => (
          <div key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <Texto
                  etiqueta="A restrição"
                  valor={r.restricao}
                  aoGuardar={(v) => restricoes.guardar({ ...r, restricao: v } as Partial<Restricao> & Record<string, unknown>)}
                />
              </div>
              <button className="apagar" aria-label="Apagar" onClick={() => restricoes.apagar(r.id)}>×</button>
            </div>
            <Interruptor
              texto="Aguenta o calendário actual"
              pequeno
              ligado={r.aguenta}
              aoMudar={(v) => restricoes.guardar({ ...r, aguenta: v } as Partial<Restricao> & Record<string, unknown>)}
            />
            <hr className="separador" />
          </div>
        ))}
        <button
          className="accao"
          onClick={() => restricoes.guardar({ decada, restricao: null, aguenta: false })}
        >
          Nova restrição
        </button>
      </Cartao>

      <Cartao
        titulo="5 — Odyssey Plans"
        nota="A terceira é a que interessa: a que farias se dinheiro e imagem não contassem. Se as três forem parecidas, o exercício não foi feito."
      >
        {[1, 2, 3].map((v) => {
          const l = odyssey.linhas.find((o) => o.versao === v)
          const gravar = (p: Partial<Odyssey>) =>
            odyssey.guardar({ ...(l ?? { versao: v }), ...p } as Partial<Odyssey> & Record<string, unknown>)
          return (
            <div key={v} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h3>Versão {v}{v === 3 ? ' — a radical' : ''}</h3>
              <Texto etiqueta="Título" valor={l?.titulo} aoGuardar={(t) => gravar({ titulo: t })} />
              <Texto etiqueta="Os próximos 5 anos" valor={l?.descricao} linhas={4} aoGuardar={(d) => gravar({ descricao: d })} />
              <hr className="separador" />
            </div>
          )
        })}
      </Cartao>
    </>
  )
}

// --- Vida em semanas -------------------------------------------------------

interface Perfil extends Linha { data_nascimento: string | null; idade_alvo: number }
interface Ambicao extends Linha { numero: number; ambicao: string | null; nos_cinco: boolean }

function Vida() {
  const perfil = useLinhaUnica<Perfil>('perfil', {}, { idade_alvo: 90 })
  const ambicoes = useColeccao<Ambicao>('ambicoes', [], { ordenar: { coluna: 'numero' } })

  const nascimento = perfil.valor.data_nascimento
  const alvo = perfil.valor.idade_alvo || 90

  const contas = useMemo(() => {
    if (!nascimento) return null
    const vividas = Math.max(0, Math.floor(diasEntre(nascimento, hoje()) / 7))
    const totais = alvo * 52
    return { vividas, totais, restantes: Math.max(0, totais - vividas) }
  }, [nascimento, alvo])

  const escolhidas = ambicoes.linhas.filter((a) => a.nos_cinco).length

  return (
    <>
      <Cartao titulo="Vida em semanas" nota="Cada quadrado é uma semana. Linhas são anos de vida, colunas as 52 semanas.">
        <Data
          etiqueta="Data de nascimento"
          valor={nascimento}
          aoGuardar={(v) => perfil.guardar({ data_nascimento: v })}
        />
        {contas && (
          <>
            <div className="numeros" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="numero">
                <div className="valor">{contas.vividas.toLocaleString('pt-PT')}</div>
                <div className="rotulo">semanas vividas</div>
              </div>
              <div className="numero">
                <div className="valor">{contas.restantes.toLocaleString('pt-PT')}</div>
                <div className="rotulo">restantes até aos {alvo}</div>
              </div>
            </div>
            <div className="rolavel">
              <Grelha vividas={contas.vividas} anos={alvo} />
            </div>
            <p className="nota">
              {deIso(nascimento!).getFullYear()} → {deIso(nascimento!).getFullYear() + alvo}.
              Olhar um minuto e fechar.
            </p>
          </>
        )}
      </Cartao>

      <Cartao
        titulo="Regra 5/25"
        direita={`${escolhidas}/5`}
        nota="25 ambições, escolher 5. A lista de evitar é o produto do exercício, não a dos escolhidos."
      >
        {Array.from({ length: 25 }, (_, i) => i + 1).map((n) => {
          const l = ambicoes.linhas.find((a) => a.numero === n)
          const gravar = (p: Partial<Ambicao>) =>
            ambicoes.guardar({
              ...(l ?? { numero: n, ambicao: null, nos_cinco: false }), ...p,
            } as Partial<Ambicao> & Record<string, unknown>)
          return (
            <div key={n} className="item">
              <span className="ordem">{n}</span>
              <div style={{ flex: 1 }}>
                <Texto valor={l?.ambicao} aoGuardar={(v) => gravar({ ambicao: v })} dica="Ambição" />
              </div>
              <Interruptor
                texto=""
                pequeno
                ligado={Boolean(l?.nos_cinco)}
                aoMudar={(v) => gravar({ nos_cinco: v })}
              />
            </div>
          )
        })}
        {escolhidas > 5 && (
          <p className="nota aviso">São {escolhidas}. O exercício são cinco — as outras vinte evitam-se activamente.</p>
        )}
      </Cartao>
    </>
  )
}

function Grelha({ vividas, anos }: { vividas: number; anos: number }) {
  // 52 colunas por linha, uma linha por ano de vida.
  const celulas = useMemo(() => {
    const total = anos * 52
    return Array.from({ length: total }, (_, i) => {
      const classe =
        i < vividas ? 'vivida' : i === vividas ? 'agora' : ''
      const marcaDecada = Math.floor(i / 52) % 10 === 0 && i % 52 === 0 ? ' decada' : ''
      return classe + marcaDecada
    })
  }, [vividas, anos])

  return (
    <div className="semanas" style={{ minWidth: 320 }}>
      {celulas.map((c, i) => (
        <i key={i} className={c} />
      ))}
    </div>
  )
}

// --- Catálogo --------------------------------------------------------------

interface Uso extends Linha { tecnica: number; estado: EstadoTecnica }

function Catalogo() {
  const col = useColeccao<Uso>('catalogo_uso', [])
  const [horizonte, setHorizonte] = useState<string | null>(null)

  const estados = useMemo(
    () => new Map(col.linhas.map((u) => [u.tecnica, u.estado])),
    [col.linhas],
  )
  const aUsar = col.linhas.filter((u) => u.estado === 'usar').length

  const visiveis = horizonte ? TECNICAS.filter((t) => t.horizonte === horizonte) : TECNICAS

  return (
    <>
      <Cartao
        titulo="Catálogo"
        direita={`${aUsar} a usar já`}
        nota="As 45 técnicas, com origem e primeiro passo. Marcar o que vai mesmo ser usado."
      >
        <div className="abas">
          <button className={horizonte === null ? 'activa' : ''} onClick={() => setHorizonte(null)}>Todas</button>
          {HORIZONTES.map((h) => (
            <button key={h} className={horizonte === h ? 'activa' : ''} onClick={() => setHorizonte(h)}>{h}</button>
          ))}
        </div>
        {aUsar > 6 && (
          <p className="nota aviso">
            Se 'A usar já' passar de seis, não é um sistema — é uma lista de intenções.
          </p>
        )}
      </Cartao>

      <Cartao>
        {visiveis.map((t) => (
          <div key={t.n} className="tecnica">
            <div className="cima">
              <span className="num">{t.n}</span>
              <span className="nome">{t.nome}</span>
              <span className="origem">{t.origem}</span>
            </div>
            <p className="desc">{t.oQueE}</p>
            <p className="passo">{t.passo}</p>
            <div className="estados">
              <Escolha
                opcoes={ESTADOS_TECNICA}
                valor={estados.get(t.n) ?? null}
                aoMudar={(e) => {
                  const l = col.linhas.find((u) => u.tecnica === t.n)
                  if (e === null && l) col.apagar(l.id)
                  else if (e) col.guardar({ ...(l ?? { tecnica: t.n }), estado: e } as Partial<Uso> & Record<string, unknown>)
                }}
              />
              <p className="nota" style={{ marginTop: 4 }}>Onde: {t.onde}</p>
            </div>
          </div>
        ))}
      </Cartao>

      <p className="nota aviso">
        45 técnicas dão sensação de sistema e nenhuma prática. Se ao fim de um mês
        só o Diário e o Semanal tiverem letra dentro, esses dois são o teu sistema —
        o resto é referência.
      </p>
    </>
  )
}
