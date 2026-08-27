import { useState } from 'react'
import { Cabecalho, SelectorData } from '../componentes/estrutura'
import { Cartao, Data, Escolha, Interruptor, Numero, Texto } from '../componentes/campos'
import { useColeccao, useLinhaUnica } from '../lib/dados'
import { useAreas } from '../lib/areas'
import { curta, hoje, segundaDe, somarDias } from '../lib/datas'
import { BURNOUT, type Linha, type Semanal } from '../lib/tipos'

const REVISAO = [
  ['wr_inbox', 'Inbox a zero'],
  ['wr_accoes', 'Acções revistas'],
  ['wr_projectos', 'Projectos revistos'],
  ['wr_calendario', 'Calendário revisto'],
  ['wr_talvez', 'Lista "talvez"'],
  ['wr_areas', 'Áreas revistas'],
  ['wr_prioridades', 'Prioridades da semana'],
] as const

/** A semana: prioridades, weekly review, rose/thorn/bud, e a decisão. */
export default function Semana() {
  const [semana, setSemana] = useState(segundaDe(hoje()))
  const { valor, guardar } = useLinhaUnica<Semanal>('semanal', { semana_de: semana }, {
    wr_inbox: false, wr_accoes: false, wr_projectos: false, wr_calendario: false,
    wr_talvez: false, wr_areas: false, wr_prioridades: false,
    play: false, power: false, people: false,
    descanso: false, recarga: false, realinhamento: false,
  })

  const feitas = REVISAO.filter(([c]) => valor[c]).length
  const percentagem = Math.round((feitas / REVISAO.length) * 100)

  const disponiveis = valor.horas_disponiveis ?? 0
  const maximo = Math.round(disponiveis * 0.6 * 10) / 10
  const planeadas = valor.horas_planeadas ?? 0
  const excesso = Math.round((planeadas - maximo) * 10) / 10

  return (
    <>
      <Cabecalho
        titulo="Semana"
        sub={`${curta(semana)} – ${curta(somarDias(semana, 6))}`}
      />
      <main className="conteudo">
        <SelectorData valor={semana} aoMudar={(d) => setSemana(segundaDe(d))} passo={7} />

        <Cartao titulo="As 3 prioridades">
          <Texto valor={valor.prioridade_1} aoGuardar={(v) => guardar({ prioridade_1: v })} dica="1" />
          <Texto valor={valor.prioridade_2} aoGuardar={(v) => guardar({ prioridade_2: v })} dica="2" />
          <Texto valor={valor.prioridade_3} aoGuardar={(v) => guardar({ prioridade_3: v })} dica="3" />
        </Cartao>

        <Cartao titulo="NICE goal" nota="Near-term, Input-based, Controllable, Energising. Sobre o que fazes, não o resultado.">
          <Texto
            valor={valor.nice_goal}
            aoGuardar={(v) => guardar({ nice_goal: v })}
            dica="O input que controlo"
            linhas={2}
          />
        </Cartao>

        <Cartao titulo="A experiência" nota="Teste com data de decisão marcada à partida. Retira a identidade do falhanço.">
          <Texto valor={valor.experiencia} aoGuardar={(v) => guardar({ experiencia: v })} linhas={2} />
          <Data etiqueta="Decido em" valor={valor.decide_em} aoGuardar={(v) => guardar({ decide_em: v })} />
        </Cartao>

        <Cartao titulo="Regra dos 60%" nota="Planear só 60% do tempo disponível; o resto absorve imprevistos.">
          <div className="linha-campos">
            <Numero
              etiqueta="Horas disponíveis"
              valor={valor.horas_disponiveis}
              aoGuardar={(v) => guardar({ horas_disponiveis: v })}
            />
            <Numero
              etiqueta="Já planeadas"
              valor={valor.horas_planeadas}
              aoGuardar={(v) => guardar({ horas_planeadas: v })}
            />
          </div>
          <div className="numeros">
            <div className="numero">
              <div className="valor">{disponiveis ? maximo : '—'}</div>
              <div className="rotulo">máx. a planear</div>
            </div>
            <div className="numero">
              <div className="valor">{planeadas || '—'}</div>
              <div className="rotulo">planeadas</div>
            </div>
            <div className="numero">
              <div className="valor" style={{ color: excesso > 0 ? 'var(--alerta)' : 'var(--bom)' }}>
                {disponiveis ? (excesso > 0 ? excesso : 0) : '—'}
              </div>
              <div className="rotulo">a cortar</div>
            </div>
          </div>
          <Texto
            etiqueta="Dias temáticos"
            valor={valor.dias_tematicos}
            aoGuardar={(v) => guardar({ dias_tematicos: v })}
            dica="Tema a 3 dias, 2 livres"
          />
          <Texto
            etiqueta="Semana ideal vs real"
            valor={valor.nota_ideal_real}
            aoGuardar={(v) => guardar({ nota_ideal_real: v })}
            linhas={2}
          />
        </Cartao>

        <Cartao titulo="Weekly review" direita={`${percentagem}%`} nota="30-60 min fixos, mesmo dia e hora.">
          <div className="grelha-interruptores">
            {REVISAO.map(([campo, texto]) => (
              <Interruptor
                key={campo}
                texto={texto}
                pequeno
                ligado={Boolean(valor[campo])}
                aoMudar={(v) => guardar({ [campo]: v } as Partial<Semanal>)}
              />
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Rose / Thorn / Bud">
          <Texto etiqueta="Rose — o que está bom" valor={valor.rose} aoGuardar={(v) => guardar({ rose: v })} />
          <Texto etiqueta="Thorn — o que dói" valor={valor.thorn} aoGuardar={(v) => guardar({ thorn: v })} />
          <Texto etiqueta="Bud — o que está a germinar" valor={valor.bud} aoGuardar={(v) => guardar({ bud: v })} />
        </Cartao>

        <Cartao titulo="Remoção da semana" nota="Via negativa: remover rende mais do que acrescentar, e não exige tempo novo.">
          <Texto valor={valor.remocao} aoGuardar={(v) => guardar({ remocao: v })} dica="O que sai" />
        </Cartao>

        <Cartao titulo="Energizadores e sustentadores">
          <label className="nota">Play, Power, People — as fontes de energia positiva.</label>
          <div className="grelha-interruptores" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <Interruptor texto="Play" pequeno ligado={valor.play} aoMudar={(v) => guardar({ play: v })} />
            <Interruptor texto="Power" pequeno ligado={valor.power} aoMudar={(v) => guardar({ power: v })} />
            <Interruptor texto="People" pequeno ligado={valor.people} aoMudar={(v) => guardar({ people: v })} />
          </div>
          <label className="nota">Descanso, recarga, realinhamento — o que previne o burnout.</label>
          <div className="grelha-interruptores" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <Interruptor texto="Descanso" pequeno ligado={valor.descanso} aoMudar={(v) => guardar({ descanso: v })} />
            <Interruptor texto="Recarga" pequeno ligado={valor.recarga} aoMudar={(v) => guardar({ recarga: v })} />
            <Interruptor texto="Realinh." pequeno ligado={valor.realinhamento} aoMudar={(v) => guardar({ realinhamento: v })} />
          </div>
          <Escolha
            etiqueta="Burnout"
            opcoes={BURNOUT}
            valor={valor.burnout as (typeof BURNOUT)[number] | null}
            aoMudar={(v) => guardar({ burnout: v })}
          />
          {valor.burnout === 'Desalinhamento' && (
            <p className="nota aviso">
              O terceiro engana: não parece cansaço. Comparar horas e energia no Painel.
            </p>
          )}
        </Cartao>

        <Cartao titulo="A decisão da semana">
          <Texto valor={valor.decisao} aoGuardar={(v) => guardar({ decisao: v })} linhas={2} />
        </Cartao>

        <Balanco semana={semana} />
      </main>
    </>
  )
}

interface LinhaBalanco extends Linha {
  data_revisao: string
  area_id: string | null
  continuar: string | null
  parar: string | null
  comecar: string | null
}

/** Start / Stop / Continue, uma linha por área. A do meio primeiro. */
function Balanco({ semana }: { semana: string }) {
  const { areas } = useAreas()
  const col = useColeccao<LinhaBalanco>(
    'balanco',
    [{ coluna: 'data_revisao', op: 'eq', valor: semana }],
  )

  return (
    <Cartao
      titulo="Balanço"
      nota="Preencher primeiro PARAR. É a que ninguém preenche e a única que muda alguma coisa."
    >
      {areas.length === 0 && <p className="vazio">Definir as áreas primeiro.</p>}
      {areas.map((a) => {
        const linha = col.linhas.find((l) => l.area_id === a.id)
        const guardar = (parcial: Partial<LinhaBalanco>) =>
          col.guardar({
            ...(linha ?? { data_revisao: semana, area_id: a.id }),
            ...parcial,
          } as Partial<LinhaBalanco> & Record<string, unknown>)
        return (
          <div key={a.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="etiqueta-area">{a.nome}</span>
            <Texto etiqueta="PARAR" valor={linha?.parar} aoGuardar={(v) => guardar({ parar: v })} />
            <Texto etiqueta="Continuar" valor={linha?.continuar} aoGuardar={(v) => guardar({ continuar: v })} />
            <Texto etiqueta="Começar" valor={linha?.comecar} aoGuardar={(v) => guardar({ comecar: v })} />
            <hr className="separador" />
          </div>
        )
      })}
    </Cartao>
  )
}
