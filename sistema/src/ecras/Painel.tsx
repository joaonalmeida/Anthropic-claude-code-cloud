import { useMemo, useState } from 'react'
import { Cabecalho } from '../componentes/estrutura'
import { Cartao } from '../componentes/campos'
import { useColeccao } from '../lib/dados'
import { useAreas } from '../lib/areas'
import { curta, hoje, horasEntre, somarDias } from '../lib/datas'
import type { Bloco, Diario, Energia, Tarefa } from '../lib/tipos'

const PERIODOS = [
  { rotulo: '7 dias', dias: 7 },
  { rotulo: '30 dias', dias: 30 },
  { rotulo: '90 dias', dias: 90 },
  { rotulo: '1 ano', dias: 365 },
]

/**
 * O Painel. A pergunta que interessa é uma só: as horas e a energia estão
 * na mesma área? Quando não estão, é aí que está o problema.
 */
export default function Painel() {
  const { areas, nome } = useAreas()
  const [de, setDe] = useState(somarDias(hoje(), -29))
  const [ate, setAte] = useState(hoje())

  const intervalo = useMemo(
    () => [
      { coluna: 'data', op: 'gte' as const, valor: de },
      { coluna: 'data', op: 'lte' as const, valor: ate },
    ],
    [de, ate],
  )

  const diario = useColeccao<Diario>('diario', intervalo)
  const tarefas = useColeccao<Tarefa>('tarefas', intervalo)
  const blocos = useColeccao<Bloco>('blocos', intervalo)
  const energia = useColeccao<Energia>('energia', intervalo)

  const execucao = useMemo(() => {
    const comEnergia = diario.linhas.filter((d) => d.energia != null)
    return {
      dias: diario.linhas.length,
      sapos: diario.linhas.filter((d) => d.sapo_feito).length,
      tarefas: tarefas.linhas.filter((t) => t.feito).length,
      energiaMedia: comEnergia.length
        ? Math.round((comEnergia.reduce((s, d) => s + (d.energia ?? 0), 0) / comEnergia.length) * 10) / 10
        : null,
      noites: diario.linhas.filter((d) => d.fecho).length,
      horas: Math.round(
        blocos.linhas.reduce((s, b) => s + horasEntre(b.inicio.slice(0, 5), b.fim.slice(0, 5)), 0) * 10,
      ) / 10,
    }
  }, [diario.linhas, tarefas.linhas, blocos.linhas])

  /** Uma linha por área: para onde foram as horas, e o que a área devolveu. */
  const porArea = useMemo(() => {
    const linhas = areas.map((a) => {
      const bs = blocos.linhas.filter((b) => b.area_id === a.id)
      const es = energia.linhas.filter((e) => e.area_id === a.id)
      return {
        id: a.id,
        nome: a.nome,
        horas: Math.round(bs.reduce((s, b) => s + horasEntre(b.inicio.slice(0, 5), b.fim.slice(0, 5)), 0) * 10) / 10,
        saldo: es.reduce((s, e) => s + e.valor, 0),
        registos: es.length,
      }
    })
    const total = linhas.reduce((s, l) => s + l.horas, 0)
    const maxHoras = Math.max(1, ...linhas.map((l) => l.horas))
    const maxSaldo = Math.max(1, ...linhas.map((l) => Math.abs(l.saldo)))
    return {
      linhas: linhas
        .map((l) => ({
          ...l,
          percentagem: total > 0 ? Math.round((l.horas / total) * 100) : 0,
          larguraHoras: (l.horas / maxHoras) * 100,
          larguraSaldo: (Math.abs(l.saldo) / maxSaldo) * 50,
        }))
        .sort((a, b) => b.horas - a.horas),
      total,
    }
  }, [areas, blocos.linhas, energia.linhas])

  const leitura = useMemo(() => {
    const comEnergia = porArea.linhas.filter((l) => l.registos > 0)
    const drenou = [...comEnergia].sort((a, b) => a.saldo - b.saldo)[0]
    const deu = [...comEnergia].sort((a, b) => b.saldo - a.saldo)[0]
    const maisHoras = porArea.linhas.find((l) => l.horas > 0)

    const contagem = new Map<string, number>()
    diario.linhas.forEach((d) => {
      if (d.bloqueador) contagem.set(d.bloqueador, (contagem.get(d.bloqueador) ?? 0) + 1)
    })
    const bloqueador = [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]

    return {
      drenou: drenou && drenou.saldo < 0 ? drenou : null,
      deu: deu && deu.saldo > 0 ? deu : null,
      maisHoras: maisHoras ?? null,
      bloqueador: bloqueador ? { nome: bloqueador[0], vezes: bloqueador[1] } : null,
      // O sinal que o ficheiro original manda procurar.
      desalinhado: Boolean(maisHoras && deu && deu.saldo > 0 && maisHoras.id !== deu.id),
    }
  }, [porArea.linhas, diario.linhas])

  const aCarregar = diario.aCarregar || blocos.aCarregar || energia.aCarregar

  return (
    <>
      <Cabecalho titulo="Painel" sub={`${curta(de)} – ${curta(ate)}`} />
      <main className="conteudo">
        <Cartao>
          <div className="abas">
            {PERIODOS.map((p) => {
              const activo = de === somarDias(hoje(), -(p.dias - 1)) && ate === hoje()
              return (
                <button
                  key={p.dias}
                  className={activo ? 'activa' : ''}
                  onClick={() => {
                    setDe(somarDias(hoje(), -(p.dias - 1)))
                    setAte(hoje())
                  }}
                >
                  {p.rotulo}
                </button>
              )
            })}
          </div>
          <div className="linha-campos">
            <div className="campo">
              <label>De</label>
              <input type="date" value={de} onChange={(e) => e.target.value && setDe(e.target.value)} />
            </div>
            <div className="campo">
              <label>Até</label>
              <input type="date" value={ate} onChange={(e) => e.target.value && setAte(e.target.value)} />
            </div>
          </div>
        </Cartao>

        <Cartao titulo="Execução no período">
          <div className="numeros">
            <Numero valor={execucao.dias} rotulo="dias registados" />
            <Numero valor={execucao.sapos} rotulo="sapos feitos" />
            <Numero valor={execucao.tarefas} rotulo="tarefas feitas" />
            <Numero valor={execucao.energiaMedia ?? '—'} rotulo="energia média" />
            <Numero valor={execucao.noites} rotulo="noites fechadas" />
            <Numero valor={execucao.horas} rotulo="horas em blocos" />
          </div>
        </Cartao>

        <Cartao
          titulo="Onde o tempo foi vs onde a energia foi"
          nota="A pergunta que interessa: as horas e a energia estão na mesma área?"
        >
          {aCarregar && porArea.total === 0 && <p className="vazio">A ler…</p>}
          {!aCarregar && porArea.total === 0 && energia.linhas.length === 0 && (
            <p className="vazio">
              Sem blocos nem registos de energia neste período. Duas semanas de
              registo antes de tirar conclusões.
            </p>
          )}
          <div className="barras">
            {porArea.linhas.map((l) => (
              <div
                key={l.id}
                className={`barra${leitura.desalinhado && l.id === leitura.maisHoras?.id ? ' desalinhada' : ''}`}
              >
                <div className="topo">
                  <span>{l.nome}</span>
                  <span className="n">
                    {l.horas} h · {l.percentagem}% · saldo {l.saldo > 0 ? '+' : ''}{l.saldo}
                  </span>
                </div>
                <div className="par">
                  <div className="calha tempo">
                    <div className="cheio" style={{ width: `${l.larguraHoras}%` }} />
                  </div>
                  <div className="calha energia">
                    {l.saldo < 0 && <div className="cheio menos" style={{ width: `${l.larguraSaldo}%` }} />}
                    {l.saldo > 0 && <div className="cheio mais" style={{ width: `${l.larguraSaldo}%` }} />}
                  </div>
                </div>
                <div className="legenda">
                  <span>tempo</span>
                  <span>{l.registos} registos de energia</span>
                </div>
              </div>
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Leitura">
          <Leitura rotulo="Área que mais drenou" valor={leitura.drenou ? `${leitura.drenou.nome} (${leitura.drenou.saldo})` : '—'} />
          <Leitura rotulo="Área que mais deu" valor={leitura.deu ? `${leitura.deu.nome} (+${leitura.deu.saldo})` : '—'} />
          <Leitura rotulo="Área com mais horas" valor={leitura.maisHoras ? `${nome(leitura.maisHoras.id)} (${leitura.maisHoras.horas} h)` : '—'} />
          <Leitura rotulo="Bloqueador mais frequente" valor={leitura.bloqueador ? `${leitura.bloqueador.nome} · ${leitura.bloqueador.vezes}×` : '—'} />
          {leitura.desalinhado && (
            <p className="nota leitura">
              A área com mais horas não é a área com mais energia. Não é falta de
              disciplina — é desalinhamento, e resolve-se a mudar o que se faz,
              não a fazer mais.
            </p>
          )}
        </Cartao>
      </main>
    </>
  )
}

function Numero({ valor, rotulo }: { valor: number | string; rotulo: string }) {
  return (
    <div className="numero">
      <div className="valor">{valor}</div>
      <div className="rotulo">{rotulo}</div>
    </div>
  )
}

function Leitura({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '0.88rem' }}>
      <span style={{ color: 'var(--texto-fraco)' }}>{rotulo}</span>
      <span style={{ fontWeight: 600, textAlign: 'right' }}>{valor}</span>
    </div>
  )
}
