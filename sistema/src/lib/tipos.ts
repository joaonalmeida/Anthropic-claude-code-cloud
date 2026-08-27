/** Uma linha de qualquer tabela: id + dono, o resto varia. */
export interface Linha {
  id: string
  user_id: string
  [campo: string]: unknown
}

export type Tabela =
  | 'areas' | 'perfil' | 'catalogo_uso'
  | 'diario' | 'tarefas' | 'blocos' | 'energia'
  | 'semanal' | 'balanco' | 'mensal' | 'ciclos' | 'ciclo_semanas'
  | 'anual' | 'okrs'
  | 'decada_inventario' | 'decada_respostas' | 'decada_regras'
  | 'decada_restricoes' | 'odyssey'
  | 'roda_vida' | 'ambicoes' | 'matriz'

/**
 * Onde a tabela tem uma chave natural (um dia, uma semana, um ano), o upsert
 * resolve por essa chave e não pelo id — assim o mesmo dia escrito de dois
 * telemóveis dá uma linha, não duas.
 */
export const CONFLITO: Partial<Record<Tabela, string>> = {
  areas: 'user_id,nome',
  perfil: 'user_id',
  catalogo_uso: 'user_id,tecnica',
  diario: 'user_id,data',
  semanal: 'user_id,semana_de',
  balanco: 'user_id,data_revisao,area_id',
  mensal: 'user_id,mes',
  ciclos: 'user_id,nome',
  ciclo_semanas: 'user_id,ciclo_id,semana',
  anual: 'user_id,ano',
  decada_inventario: 'user_id,ano',
  decada_respostas: 'user_id,decada,pergunta',
  odyssey: 'user_id,versao',
  roda_vida: 'user_id,data_medicao,dominio',
  ambicoes: 'user_id,numero',
  matriz: 'user_id,data_revisao,area_id',
}

/** A tabela perfil é a única sem coluna id: a chave primária é o user_id. */
export const SEM_ID: Tabela[] = ['perfil']

export interface Area extends Linha {
  nome: string
  papel: string | null
  padrao: string | null
  ordem: number
  arquivada: boolean
}

export interface Diario extends Linha {
  data: string
  sapo: string | null
  sapo_feito: boolean
  energia: number | null
  deu_energia: string | null
  bloqueador: string | null
  fecho: boolean
  nota: string | null
}

export interface Tarefa extends Linha {
  data: string
  metodo: 'MIT' | 'Ivy Lee'
  ordem: number
  tarefa: string
  feito: boolean
  area_id: string | null
}

export interface Bloco extends Linha {
  data: string
  inicio: string
  fim: string
  descricao: string | null
  area_id: string | null
  cumprido: boolean
}

export interface Energia extends Linha {
  data: string
  actividade: string
  area_id: string | null
  minutos: number | null
  valor: number
}

export interface Semanal extends Linha {
  semana_de: string
  prioridade_1: string | null
  prioridade_2: string | null
  prioridade_3: string | null
  nice_goal: string | null
  experiencia: string | null
  decide_em: string | null
  horas_disponiveis: number | null
  horas_planeadas: number | null
  dias_tematicos: string | null
  nota_ideal_real: string | null
  wr_inbox: boolean
  wr_accoes: boolean
  wr_projectos: boolean
  wr_calendario: boolean
  wr_talvez: boolean
  wr_areas: boolean
  wr_prioridades: boolean
  rose: string | null
  thorn: string | null
  bud: string | null
  remocao: string | null
  play: boolean
  power: boolean
  people: boolean
  descanso: boolean
  recarga: boolean
  realinhamento: boolean
  burnout: string | null
  decisao: string | null
}

export const BLOQUEADORES = ['Medo', 'Dúvida', 'Inércia'] as const
export const BURNOUT = ['Nenhum', 'Excesso', 'Esgotamento', 'Desalinhamento'] as const
export const ESTADOS_OKR = ['Por começar', 'Em curso', 'Atingido', 'Falhado', 'Abandonado'] as const
export const DOMINIOS_RODA = [
  'Saúde', 'Carreira', 'Dinheiro', 'Família', 'Amigos', 'Amor', 'Crescimento', 'Lazer',
] as const
export const AREAS_INICIAIS = ['Família', 'Saúde', 'Amigos', 'Trabalho', 'Dinheiro', 'Eu'] as const
