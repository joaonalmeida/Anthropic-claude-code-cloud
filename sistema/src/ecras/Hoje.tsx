import { useMemo, useState } from 'react'
import { Cabecalho, SelectorData } from '../componentes/estrutura'
import {
  Cartao, Escala, Escolha, Interruptor, SelectorArea, Texto,
} from '../componentes/campos'
import { useColeccao, useLinhaUnica } from '../lib/dados'
import { useAreas } from '../lib/areas'
import { hoje as diaDeHoje, horasEntre, nomeDoDia, porExtenso } from '../lib/datas'
import { BLOQUEADORES, type Bloco, type Diario, type Energia, type Tarefa } from '../lib/tipos'

/**
 * O dia inteiro num ecrã: o sapo, as tarefas, os blocos e a energia.
 * É o separador que se abre todos os dias — por isso é o primeiro.
 */
export default function Hoje() {
  const [data, setData] = useState(diaDeHoje())

  return (
    <>
      <Cabecalho titulo={porExtenso(data)} sub={nomeDoDia(data)} />
      <main className="conteudo">
        <SelectorData valor={data} aoMudar={setData} />
        <BlocoDiario data={data} />
        <BlocoTarefas data={data} />
        <BlocoBlocos data={data} />
        <BlocoEnergia data={data} />
      </main>
    </>
  )
}

// --- Diário ----------------------------------------------------------------

function BlocoDiario({ data }: { data: string }) {
  const { valor, guardar } = useLinhaUnica<Diario>('diario', { data }, {
    sapo_feito: false, fecho: false,
  })

  return (
    <>
      <Cartao titulo="O sapo" nota="A tarefa mais desagradável primeiro, antes do email.">
        <Texto
          valor={valor.sapo}
          aoGuardar={(v) => guardar({ sapo: v })}
          dica="O que estou a evitar"
        />
        <Interruptor
          texto="Comido"
          ligado={valor.sapo_feito}
          aoMudar={(v) => guardar({ sapo_feito: v })}
        />
      </Cartao>

      <Cartao titulo="O dia">
        <Escala
          etiqueta="Energia"
          min={1}
          max={10}
          valor={valor.energia}
          aoMudar={(v) => guardar({ energia: v })}
          extremos={['esgotado', 'cheio']}
        />
        <Texto
          etiqueta="Deu energia"
          valor={valor.deu_energia}
          aoGuardar={(v) => guardar({ deu_energia: v })}
          dica="O que hoje encheu, não o que agradou"
        />
        <Escolha
          etiqueta="Bloqueador"
          opcoes={BLOQUEADORES}
          valor={valor.bloqueador as (typeof BLOQUEADORES)[number] | null}
          aoMudar={(v) => guardar({ bloqueador: v })}
        />
        <Texto
          etiqueta="Nota — desbloqueio, alter ego, o que sobrou"
          valor={valor.nota}
          aoGuardar={(v) => guardar({ nota: v })}
          linhas={3}
        />
        <Interruptor
          texto="Noite fechada — shutdown feito"
          ligado={valor.fecho}
          aoMudar={(v) => guardar({ fecho: v })}
        />
      </Cartao>
    </>
  )
}

// --- Tarefas ---------------------------------------------------------------

const LIMITE: Record<string, number> = { MIT: 3, 'Ivy Lee': 6 }

function BlocoTarefas({ data }: { data: string }) {
  const { nome } = useAreas()
  const col = useColeccao<Tarefa>('tarefas', [{ coluna: 'data', op: 'eq', valor: data }], {
    ordenar: { coluna: 'ordem' },
  })
  const [metodo, setMetodo] = useState<'MIT' | 'Ivy Lee'>('MIT')
  const [nova, setNova] = useState('')

  const doMetodo = useMemo(
    () => col.linhas.filter((t) => t.metodo === metodo).sort((a, b) => a.ordem - b.ordem),
    [col.linhas, metodo],
  )
  const limite = LIMITE[metodo]
  const feitas = doMetodo.filter((t) => t.feito).length

  const acrescentar = () => {
    const texto = nova.trim()
    if (!texto) return
    col.guardar({
      data,
      metodo,
      ordem: (doMetodo[doMetodo.length - 1]?.ordem ?? 0) + 1,
      tarefa: texto,
      feito: false,
      area_id: null,
    })
    setNova('')
  }

  return (
    <Cartao
      titulo="Tarefas"
      direita={`${feitas}/${doMetodo.length}`}
      nota={
        metodo === 'MIT'
          ? 'Três tarefas que definem o sucesso do dia, escolhidas na véspera.'
          : 'Seis por ordem, feitas em sequência, sem saltar.'
      }
    >
      <div className="abas">
        {(['MIT', 'Ivy Lee'] as const).map((m) => (
          <button key={m} className={metodo === m ? 'activa' : ''} onClick={() => setMetodo(m)}>
            {m} ({LIMITE[m]})
          </button>
        ))}
      </div>

      <div className="lista">
        {doMetodo.length === 0 && <p className="vazio">Nada escrito para hoje.</p>}
        {doMetodo.map((t, i) => (
          <div key={t.id} className={`item${t.feito ? ' feito' : ''}`}>
            <span className="ordem">{i + 1}</span>
            <span
              className="interruptor pequeno"
              style={{ padding: 0, border: 'none', background: 'none' }}
              onClick={() => col.guardar({ id: t.id, feito: !t.feito })}
            >
              <span className={`caixa${t.feito ? ' ligado' : ''}`} style={
                t.feito ? { background: 'var(--bom)', borderColor: 'var(--bom)' } : undefined
              }>
                {t.feito ? '✓' : ''}
              </span>
            </span>
            <span className="corpo">
              <span className="titulo">{t.tarefa}</span>
              {t.area_id && <span className="meta">{nome(t.area_id)}</span>}
            </span>
            <select
              value={t.area_id ?? ''}
              onChange={(e) => col.guardar({ id: t.id, area_id: e.target.value || null })}
              aria-label="Área"
              style={{
                background: 'transparent', border: 'none', color: 'var(--area)',
                fontSize: '0.72rem', maxWidth: 84,
              }}
            >
              <option value="">área</option>
              <AreasOpcoes />
            </select>
            <button className="apagar" aria-label="Apagar" onClick={() => col.apagar(t.id)}>×</button>
          </div>
        ))}
      </div>

      {doMetodo.length >= limite && (
        <p className="nota aviso">
          {metodo === 'MIT'
            ? 'Já são três. A quarta não é uma MIT — é uma lista de intenções.'
            : 'Já são seis. O método é fazer estas por ordem, não juntar a sétima.'}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <div className="campo" style={{ flex: 1 }}>
          <input
            type="text"
            value={nova}
            placeholder="Nova tarefa"
            onChange={(e) => setNova(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && acrescentar()}
          />
        </div>
        <button className="accao" onClick={acrescentar} disabled={!nova.trim()}>+</button>
      </div>
    </Cartao>
  )
}

function AreasOpcoes() {
  const { areas } = useAreas()
  return (
    <>
      {areas.map((a) => (
        <option key={a.id} value={a.id}>{a.nome}</option>
      ))}
    </>
  )
}

// --- Blocos ----------------------------------------------------------------

function BlocoBlocos({ data }: { data: string }) {
  const { nome } = useAreas()
  const col = useColeccao<Bloco>('blocos', [{ coluna: 'data', op: 'eq', valor: data }], {
    ordenar: { coluna: 'inicio' },
  })
  const [inicio, setInicio] = useState('09:00')
  const [fim, setFim] = useState('10:00')
  const [descricao, setDescricao] = useState('')
  const [area, setArea] = useState<string | null>(null)

  const total = col.linhas.reduce((s, b) => s + horasEntre(b.inicio.slice(0, 5), b.fim.slice(0, 5)), 0)

  const acrescentar = () => {
    if (!descricao.trim()) return
    col.guardar({
      data, inicio, fim, descricao: descricao.trim(), area_id: area, cumprido: false,
    })
    setDescricao('')
    setInicio(fim)
  }

  return (
    <Cartao
      titulo="Blocos"
      direita={`${total.toFixed(1)} h`}
      nota="O que não está no calendário não acontece."
    >
      <div className="lista">
        {col.linhas.length === 0 && <p className="vazio">Sem blocos registados.</p>}
        {col.linhas.map((b) => (
          <div key={b.id} className="item">
            <span className="ordem" style={{ width: 'auto', flexBasis: 'auto', padding: '0 6px' }}>
              {b.inicio.slice(0, 5)}
            </span>
            <span className="corpo">
              <span className="titulo">{b.descricao}</span>
              <span className="meta">
                {b.inicio.slice(0, 5)}–{b.fim.slice(0, 5)} ·{' '}
                {horasEntre(b.inicio.slice(0, 5), b.fim.slice(0, 5))} h
                {b.area_id ? ` · ${nome(b.area_id)}` : ''}
              </span>
            </span>
            <Interruptor
              texto=""
              pequeno
              ligado={b.cumprido}
              aoMudar={(v) => col.guardar({ id: b.id, cumprido: v })}
            />
            <button className="apagar" aria-label="Apagar" onClick={() => col.apagar(b.id)}>×</button>
          </div>
        ))}
      </div>

      <hr className="separador" />
      <div className="linha-campos">
        <div className="campo">
          <label>Início</label>
          <input type="time" value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </div>
        <div className="campo">
          <label>Fim</label>
          <input type="time" value={fim} onChange={(e) => setFim(e.target.value)} />
        </div>
      </div>
      <div className="campo">
        <label>O bloco</label>
        <input
          type="text"
          value={descricao}
          placeholder="O que vai acontecer aqui"
          onChange={(e) => setDescricao(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && acrescentar()}
        />
      </div>
      <SelectorArea valor={area} aoMudar={setArea} />
      <button className="accao" onClick={acrescentar} disabled={!descricao.trim()}>
        Juntar bloco
      </button>
    </Cartao>
  )
}

// --- Energia ---------------------------------------------------------------

function BlocoEnergia({ data }: { data: string }) {
  const { nome } = useAreas()
  const col = useColeccao<Energia>('energia', [{ coluna: 'data', op: 'eq', valor: data }], {
    ordenar: { coluna: 'created_at' },
  })
  const [actividade, setActividade] = useState('')
  const [area, setArea] = useState<string | null>(null)
  const [minutos, setMinutos] = useState('')
  const [valor, setValor] = useState<number | null>(null)

  const acrescentar = () => {
    if (!actividade.trim() || valor == null) return
    col.guardar({
      data,
      actividade: actividade.trim(),
      area_id: area,
      minutos: minutos ? Number(minutos) : null,
      valor,
    })
    setActividade('')
    setMinutos('')
    setValor(null)
  }

  const saldo = col.linhas.reduce((s, e) => s + e.valor, 0)

  return (
    <Cartao
      titulo="Energia"
      direita={col.linhas.length ? `saldo ${saldo > 0 ? '+' : ''}${saldo}` : undefined}
      nota="Não é o que gostaste. É com o que ficaste depois."
    >
      <div className="lista">
        {col.linhas.length === 0 && <p className="vazio">Sem registos de energia.</p>}
        {col.linhas.map((e) => (
          <div key={e.id} className="item">
            <span
              className="ordem"
              style={{
                color: e.valor > 0 ? 'var(--bom)' : e.valor < 0 ? 'var(--alerta)' : undefined,
              }}
            >
              {e.valor > 0 ? `+${e.valor}` : e.valor}
            </span>
            <span className="corpo">
              <span className="titulo">{e.actividade}</span>
              <span className="meta">
                {e.minutos ? `${e.minutos} min` : 'sem duração'}
                {e.area_id ? ` · ${nome(e.area_id)}` : ''}
              </span>
            </span>
            <button className="apagar" aria-label="Apagar" onClick={() => col.apagar(e.id)}>×</button>
          </div>
        ))}
      </div>

      <hr className="separador" />
      <div className="campo">
        <label>O que fiz</label>
        <input
          type="text"
          value={actividade}
          placeholder="A actividade"
          onChange={(e) => setActividade(e.target.value)}
        />
      </div>
      <div className="linha-campos">
        <SelectorArea valor={area} aoMudar={setArea} />
        <div className="campo">
          <label>Minutos</label>
          <input
            type="number"
            inputMode="numeric"
            value={minutos}
            placeholder="60"
            onChange={(e) => setMinutos(e.target.value)}
          />
        </div>
      </div>
      <Escala
        etiqueta="Com o que fiquei"
        min={-2}
        max={2}
        valor={valor}
        aoMudar={setValor}
        extremos={['esgotado', 'com mais bateria']}
      />
      <button className="accao" onClick={acrescentar} disabled={!actividade.trim() || valor == null}>
        Registar
      </button>
    </Cartao>
  )
}
