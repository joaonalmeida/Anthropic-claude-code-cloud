/**
 * Datas em ISO (AAAA-MM-DD) e sempre em hora local: um dia é o dia
 * que se viveu, não o que o UTC diz. Semana começa à segunda-feira.
 */

export function iso(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const dia = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dia}`
}

export function deIso(s: string): Date {
  const [a, m, d] = s.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export const hoje = (): string => iso(new Date())

export function somarDias(s: string, n: number): string {
  const d = deIso(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}

export function somarMeses(s: string, n: number): string {
  const d = deIso(s)
  d.setMonth(d.getMonth() + n)
  return iso(d)
}

/** A segunda-feira da semana de uma data. */
export function segundaDe(s: string): string {
  const d = deIso(s)
  const dow = (d.getDay() + 6) % 7 // 0 = segunda
  d.setDate(d.getDate() - dow)
  return iso(d)
}

export function primeiroDoMes(s: string): string {
  const d = deIso(s)
  return iso(new Date(d.getFullYear(), d.getMonth(), 1))
}

export function ultimoDoMes(s: string): string {
  const d = deIso(s)
  return iso(new Date(d.getFullYear(), d.getMonth() + 1, 0))
}

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const DIAS_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

export const nomeDoDia = (s: string): string => DIAS[deIso(s).getDay()]
export const nomeDoDiaCurto = (s: string): string => DIAS_CURTO[deIso(s).getDay()]
export const nomeDoMes = (s: string): string => MESES[deIso(s).getMonth()]

/** 12 de Março */
export function porExtenso(s: string): string {
  const d = deIso(s)
  return `${d.getDate()} de ${MESES[d.getMonth()]}`
}

/** 12/03/2026 */
export function curta(s: string): string {
  const d = deIso(s)
  return `${`${d.getDate()}`.padStart(2, '0')}/${`${d.getMonth() + 1}`.padStart(2, '0')}/${d.getFullYear()}`
}

/** Março 2026 */
export function mesPorExtenso(s: string): string {
  const d = deIso(s)
  return `${MESES[d.getMonth()]} ${d.getFullYear()}`
}

export function diasEntre(de: string, ate: string): number {
  const ms = deIso(ate).getTime() - deIso(de).getTime()
  return Math.round(ms / 86_400_000)
}

/** Horas entre dois HH:MM, com a meia-noite a contar como fim de dia. */
export function horasEntre(inicio: string, fim: string): number {
  const min = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + (m || 0)
  }
  let d = min(fim) - min(inicio)
  if (d < 0) d += 24 * 60 // bloco que atravessa a meia-noite
  return Math.round((d / 60) * 100) / 100
}

export const anoDe = (s: string): number => deIso(s).getFullYear()
