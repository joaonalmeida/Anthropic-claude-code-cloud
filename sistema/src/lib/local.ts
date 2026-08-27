/**
 * Cache de leitura e fila de escrita, ambos em localStorage.
 *
 * O que isto resolve: o telemóvel entra num sítio sem rede a meio de um
 * registo. Os ecrãs continuam a mostrar o que já leram, as escritas ficam
 * em fila, e quando a rede volta a fila escoa por ordem. O Supabase continua
 * a ser a fonte de verdade — isto é só a ponte por cima dos buracos.
 */

const PREFIXO = 'sistema.v1.'
const FILA = `${PREFIXO}fila`

function ler<T>(chave: string): T | null {
  try {
    const bruto = localStorage.getItem(chave)
    return bruto ? (JSON.parse(bruto) as T) : null
  } catch {
    return null
  }
}

function escrever(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    // Quota cheia ou modo privado: perder cache é aceitável, falhar não é.
  }
}

// --- cache de leitura ------------------------------------------------------

export const cacheLer = <T>(chave: string): T | null => ler<T>(PREFIXO + 'c.' + chave)
export const cacheEscrever = (chave: string, valor: unknown): void =>
  escrever(PREFIXO + 'c.' + chave, valor)

/** No sair da sessão apaga-se tudo: os dados de uma pessoa não ficam no telemóvel de outra. */
export function limparTudo(): void {
  try {
    const chaves = Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO))
    chaves.forEach((k) => localStorage.removeItem(k))
  } catch {
    /* nada a fazer */
  }
}

// --- fila de escrita -------------------------------------------------------

export interface Operacao {
  op: string
  tabela: string
  tipo: 'guardar' | 'apagar'
  linha: Record<string, unknown>
  conflito?: string
  em: number
}

export const filaLer = (): Operacao[] => ler<Operacao[]>(FILA) ?? []
export const filaEscrever = (ops: Operacao[]): void => escrever(FILA, ops)

export function filaJuntar(op: Operacao): void {
  const fila = filaLer()
  // Guardar duas vezes a mesma linha antes de escoar: fica só a última.
  const i = fila.findIndex(
    (o) => o.tabela === op.tabela && o.tipo === op.tipo && o.linha.id === op.linha.id,
  )
  if (i >= 0 && op.tipo === 'guardar') fila[i] = op
  else fila.push(op)
  filaEscrever(fila)
}
