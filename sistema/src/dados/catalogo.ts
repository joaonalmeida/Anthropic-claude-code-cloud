/**
 * As 45 técnicas, tal como estão no ficheiro original. São fixas: o que muda
 * — usar já / mais tarde / descartada — é do utilizador e vive no Supabase.
 */

export interface Tecnica {
  n: number
  nome: string
  origem: string
  horizonte: string
  oQueE: string
  passo: string
  onde: string
}

export const TECNICAS: Tecnica[] = [
  { n: 1, nome: "Time blocking", origem: "Cal Newport", horizonte: "Dia", oQueE: "Cada bloco do calendário tem um destino. O que não está no calendário não acontece.", passo: "Registar os blocos de amanhã na véspera.", onde: "Blocos" },
  { n: 2, nome: "Regra das 3 / MIT", origem: "Most Important Tasks", horizonte: "Dia", oQueE: "Três tarefas que definem o sucesso do dia, escolhidas na véspera.", passo: "Escrever as 3 de amanhã hoje à noite.", onde: "Tarefas (método MIT)" },
  { n: 3, nome: "Método Ivy Lee", origem: "Ivy Lee, 1918", horizonte: "Dia", oQueE: "Seis tarefas por ordem, feitas em sequência, sem saltar.", passo: "Trabalhar a nº1 até acabar ou o dia acabar.", onde: "Tarefas (método Ivy Lee)" },
  { n: 4, nome: "Eat the frog", origem: "Brian Tracy", horizonte: "Dia", oQueE: "A tarefa mais desagradável primeiro, antes do email.", passo: "Identificar hoje a que evitas e fazê-la amanhã às 9h.", onde: "Diário, coluna C" },
  { n: 5, nome: "Shutdown ritual", origem: "Cal Newport", horizonte: "Dia", oQueE: "Fecho formal do dia: rever pendências, esvaziar a cabeça, declarar terminado.", passo: "Dois minutos, sempre com a mesma frase final.", onde: "Diário, coluna L" },
  { n: 6, nome: "O que pareceria se fosse divertido?", origem: "Ali Abdaal", horizonte: "Dia", oQueE: "Muda o formato da tarefa em vez de aumentar a força de vontade.", passo: "Aplicar à tarefa que arrastas há mais tempo.", onde: "Diário, coluna M" },
  { n: 7, nome: "Alter ego / efeito Batman", origem: "Todd Herman", horizonte: "Dia", oQueE: "Agir como quem já faz aquilo, para vencer a inércia do arranque.", passo: "Usar só nos primeiros 5 minutos.", onde: "Diário, coluna M" },
  { n: 8, nome: "3 bloqueadores", origem: "Ali Abdaal", horizonte: "Dia", oQueE: "Medo, dúvida, inércia. O que trava, por baixo da procrastinação.", passo: "Nomear qual está a agir hoje.", onde: "Diário, coluna K" },
  { n: 9, nome: "Weekly review (GTD)", origem: "David Allen", horizonte: "Semana", oQueE: "30-60 min fixos a esvaziar inbox, rever projectos e definir a semana.", passo: "Marcar no calendário, recorrente, mesmo dia e hora.", onde: "Semanal, colunas J-P" },
  { n: 10, nome: "Dias temáticos", origem: "Prática comum", horizonte: "Semana", oQueE: "Cada dia com um tema dominante. Reduz o custo de troca de contexto.", passo: "Atribuir tema a 3 dias, deixar 2 livres.", onde: "Semanal, coluna H" },
  { n: 11, nome: "Regra dos 60%", origem: "Prática de planeamento", horizonte: "Semana", oQueE: "Planear só 60% do tempo disponível; o resto absorve imprevistos.", passo: "Contar as horas planeadas e cortar 40%.", onde: "Semanal, colunas E-G" },
  { n: 12, nome: "Semana ordinária ideal", origem: "Ali Abdaal", horizonte: "Semana", oQueE: "Como seria uma semana normal boa — não excepcional. É molde, não horário.", passo: "Comparar com as horas reais do Painel.", onde: "Semanal, coluna I" },
  { n: 13, nome: "NICE goals", origem: "Ali Abdaal", horizonte: "Semana", oQueE: "Near-term, Input-based, Controllable, Energising. Sobre o que fazes, não o resultado.", passo: "Reescrever uma meta actual em termos de input.", onde: "Semanal, coluna C" },
  { n: 14, nome: "Experiências em vez de metas", origem: "Ali Abdaal", horizonte: "Semana", oQueE: "Teste com data de decisão marcada à partida. Retira a identidade do falhanço.", passo: "Definir a data de decisão antes de começar.", onde: "Semanal, coluna D" },
  { n: 15, nome: "Rose / Thorn / Bud", origem: "Design thinking", horizonte: "Semana", oQueE: "O que está bom, o que dói, o que está a germinar.", passo: "Uma linha de cada, cinco minutos.", onde: "Semanal, colunas Q-S" },
  { n: 16, nome: "Via negativa", origem: "Nassim Taleb", horizonte: "Semana", oQueE: "Remover rende mais do que acrescentar, e não exige tempo novo.", passo: "Uma remoção por semana.", onde: "Semanal, coluna T" },
  { n: 17, nome: "Start / Stop / Continue", origem: "Retrospectiva", horizonte: "Semana", oQueE: "Por área. O 'parar' é o que ninguém preenche e o único que muda alguma coisa.", passo: "Preencher primeiro a coluna do meio.", onde: "Balanço" },
  { n: 18, nome: "Auditoria de energia", origem: "Prática comum", horizonte: "Semana", oQueE: "O que dá e o que drena — não o que se gosta, mas com o que se fica depois.", passo: "Duas semanas de registo antes de concluir.", onde: "Energia" },
  { n: 19, nome: "3 energizadores", origem: "Ali Abdaal", horizonte: "Transversal", oQueE: "Play, Power, People. As fontes de energia positiva.", passo: "Ver qual está em falta esta semana.", onde: "Semanal, colunas U-W" },
  { n: 20, nome: "3 sustentadores", origem: "Ali Abdaal", horizonte: "Transversal", oQueE: "Descanso, recarga, realinhamento. O que previne o burnout.", passo: "Ver qual não tens há mais tempo.", onde: "Semanal, colunas X-Z" },
  { n: 21, nome: "Misalignment burnout", origem: "Ali Abdaal", horizonte: "Transversal", oQueE: "Excesso, esgotamento, desalinhamento. O terceiro engana: não parece cansaço.", passo: "Comparar horas e energia no Painel.", onde: "Painel + Semanal, coluna AA" },
  { n: 22, nome: "Balanço pessoal", origem: "Analogia contabilística", horizonte: "Mês", oQueE: "Activos e passivos por área. Um sócio errado é passivo.", passo: "Cinco de cada e ver o saldo.", onde: "Mensal, colunas G-H" },
  { n: 23, nome: "12 Week Year", origem: "Brian Moran", horizonte: "Trimestre", oQueE: "Tratar 12 semanas como um ano inteiro, com execução medida semanalmente.", passo: "Duas metas por ciclo, execução pontuada toda a semana.", onde: "Mensal & Trim., 2ª e 3ª tabelas" },
  { n: 24, nome: "Um projecto estruturante por mês", origem: "Prática", horizonte: "Mês", oQueE: "Além do corrente, um só projecto que muda alguma coisa.", passo: "Escolher um e recusar o segundo.", onde: "Mensal, coluna B" },
  { n: 25, nome: "Fecho mensal", origem: "Prática de gestão", horizonte: "Mês", oQueE: "Contas, facturas, indicadores. Ritmo fixo, mesmo dia.", passo: "Fixar o dia e a checklist.", onde: "Mensal, colunas C-F" },
  { n: 26, nome: "Tema do ano", origem: "Prática comum", horizonte: "Ano", oQueE: "Uma direcção em vez de resoluções — sobrevive ao falhanço de metas.", passo: "Uma expressão curta. Só uma.", onde: "Anual, coluna B" },
  { n: 27, nome: "OKRs pessoais", origem: "Andy Grove", horizonte: "Ano", oQueE: "3 a 5 objectivos com resultados mensuráveis.", passo: "Os KR têm de ser verificáveis por outra pessoa.", onde: "Anual, 2ª tabela" },
  { n: 28, nome: "Revisão anual em duas partes", origem: "Prática comum", horizonte: "Ano", oQueE: "Primeiro o que correu bem e mal; só depois desenhar. Nunca no mesmo dia.", passo: "Marcar dois dias separados.", onde: "Anual, colunas C-E" },
  { n: 29, nome: "As 3 perguntas", origem: "Ali Abdaal", horizonte: "Ano", oQueE: "Correu bem, não correu, estou a construir. Leve, por isso acontece.", passo: "Vinte minutos, sem preparação.", onde: "Anual, colunas C-E" },
  { n: 30, nome: "Pre-mortem", origem: "Gary Klein", horizonte: "Ano", oQueE: "Imaginar o ano já falhado e identificar a causa agora.", passo: "Escrever o post-mortem antes de começar.", onde: "Anual, colunas F-I" },
  { n: 31, nome: "Inventário factual", origem: "Revisão de década", horizonte: "Década", oQueE: "Listar sem julgar, ano a ano, com fotos, calendário e extractos.", passo: "Nunca de memória — a memória limpa a narrativa.", onde: "Década, 1ª tabela" },
  { n: 32, nome: "As 6 perguntas duras", origem: "Revisão de década", horizonte: "Década", oQueE: "Retorno, custo, inércia, perdas, o que nunca fiz, premissas nunca questionadas.", passo: "Por escrito, longo, fora de casa.", onde: "Década, 2ª tabela" },
  { n: 33, nome: "Extrair regras, não lições", origem: "Revisão de década", horizonte: "Década", oQueE: "'Dizer que não' não muda nada. 'Nunca mais de dois sócios' muda.", passo: "Converter cada lição em regra operacional.", onde: "Década, 3ª tabela" },
  { n: 34, nome: "Definir por restrições", origem: "Revisão de década", horizonte: "Década", oQueE: "Menos metas, mais limites: o que não volto a fazer, que trabalho recuso.", passo: "Testar cada restrição contra o calendário actual.", onde: "Década, 4ª tabela" },
  { n: 35, nome: "Odyssey Plans", origem: "Burnett & Evans", horizonte: "Fase de vida", oQueE: "Três versões dos próximos 5 anos, uma delas radicalmente diferente.", passo: "A terceira é a que interessa.", onde: "Década, 5ª tabela" },
  { n: 36, nome: "Revisão de década", origem: "Prática comum", horizonte: "Fase de vida", oQueE: "A cada 5 ou 10 anos, questionar premissas que já não se questionam.", passo: "Dois dias, fora de casa, sem ecrã.", onde: "Década" },
  { n: 37, nome: "Regra 5/25", origem: "atribuída a Buffett", horizonte: "Fase de vida", oQueE: "25 ambições, escolher 5, evitar activamente as outras 20.", passo: "A lista de evitar é o produto do exercício.", onde: "Vida em semanas" },
  { n: 38, nome: "Vida em semanas", origem: "Tim Urban", horizonte: "Fase de vida", oQueE: "A grelha das ~4700 semanas. Memento mori visual.", passo: "Pôr a data de nascimento e olhar um minuto.", onde: "Vida em semanas" },
  { n: 39, nome: "Horizons of Focus", origem: "David Allen", horizonte: "Áreas", oQueE: "Seis altitudes, de acções correntes a propósito.", passo: "Quando algo não encaixa, o nível acima está mal definido.", onde: "Áreas, 4ª tabela" },
  { n: 40, nome: "Four Burners", origem: "James Clear", horizonte: "Áreas", oQueE: "Para ter sucesso desligas um bico; para muito sucesso, dois.", passo: "Trade-off a escolher, não problema a resolver.", onde: "Áreas, 3ª tabela" },
  { n: 41, nome: "Dashboard (DYL)", origem: "Burnett & Evans", horizonte: "Áreas", oQueE: "Saúde, Trabalho, Diversão, Amor. Sem metas — só ver o desequilíbrio.", passo: "Marcar onde estás e não fazer mais nada.", onde: "Áreas, 3ª tabela" },
  { n: 42, nome: "Roda da Vida", origem: "Coaching clássico", horizonte: "Áreas", oQueE: "8 domínios de 1 a 10, medidos várias vezes ao longo do tempo.", passo: "A mais baixa pode estar baixa de propósito.", onde: "Áreas, 2ª tabela" },
  { n: 43, nome: "Áreas de responsabilidade (PARA)", origem: "Tiago Forte", horizonte: "Áreas", oQueE: "Papéis reais com padrão de qualidade, em vez de domínios abstractos.", passo: "Escrever o padrão de cada papel.", onde: "Áreas, 1ª tabela" },
  { n: 44, nome: "Matriz áreas × horizontes", origem: "Síntese", horizonte: "Transversal", oQueE: "Cada área tem de aparecer em pelo menos um horizonte.", passo: "As células vazias são a conclusão.", onde: "Matriz" },
  { n: 45, nome: "Captura única + calendário único", origem: "GTD / prática", horizonte: "Transversal", oQueE: "Uma entrada para tudo, uma fonte de verdade para o tempo.", passo: "Escolher e fechar as outras.", onde: "Fora deste ficheiro" },
]

export const HORIZONTES = ["Dia", "Semana", "Transversal", "Mês", "Trimestre", "Ano", "Década", "Fase de vida", "Áreas"] as const

export const ESTADOS_TECNICA = ['usar', 'depois', 'descartada'] as const
export type EstadoTecnica = (typeof ESTADOS_TECNICA)[number]

export const ROTULO_ESTADO: Record<EstadoTecnica, string> = {
  usar: 'A usar já',
  depois: 'Mais tarde',
  descartada: 'Descartada',
}
