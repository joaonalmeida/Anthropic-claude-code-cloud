-- ============================================================================
-- SISTEMA — esquema completo
-- Correr uma vez no SQL Editor do Supabase (Dashboard → SQL Editor → New query).
-- É idempotente: pode voltar a correr sem estragar dados.
--
-- Princípio do ficheiro original: cada registo tem data e acumula.
-- Nada se escreve por cima. Por isso quase tudo aqui é uma linha nova,
-- e não uma célula alterada.
--
-- Toda a segurança assenta em Row Level Security: cada linha pertence a um
-- utilizador e só esse utilizador a vê. A chave anon do cliente é pública
-- por desenho — o que protege os dados são as políticas aqui em baixo.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- REFERÊNCIAS
-- ---------------------------------------------------------------------------

-- As áreas alimentam todo o sistema (o "verde" da legenda do ficheiro).
create table if not exists public.areas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  nome        text not null,
  papel       text,          -- papel real (PARA): 'sócio', 'pai', 'proprietário'
  padrao      text,          -- padrão de qualidade que me comprometo a manter
  ordem       int  not null default 0,
  arquivada   boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (user_id, nome)
);

-- Perfil: data de nascimento para a grelha de semanas.
create table if not exists public.perfil (
  user_id           uuid primary key references auth.users on delete cascade,
  data_nascimento   date,
  idade_alvo        int not null default 90,
  updated_at        timestamptz not null default now()
);

-- Catálogo: as 45 técnicas vivem no código (são fixas).
-- Aqui guarda-se só a decisão: usar já / mais tarde / descartada.
create table if not exists public.catalogo_uso (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  tecnica     int  not null,   -- 1..45
  estado      text not null check (estado in ('usar', 'depois', 'descartada')),
  updated_at  timestamptz not null default now(),
  unique (user_id, tecnica)
);

-- ---------------------------------------------------------------------------
-- REGISTOS — uma linha nova de cada vez
-- ---------------------------------------------------------------------------

-- Diário: uma linha por dia.
create table if not exists public.diario (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users on delete cascade,
  data         date not null,
  sapo         text,                                    -- o que estou a evitar
  sapo_feito   boolean not null default false,
  energia      int check (energia between 1 and 10),
  deu_energia  text,
  bloqueador   text check (bloqueador in ('Medo', 'Dúvida', 'Inércia')),
  fecho        boolean not null default false,          -- shutdown ritual
  nota         text,                                    -- desbloqueio, alter ego, o que sobrou
  updated_at   timestamptz not null default now(),
  unique (user_id, data)
);

-- Tarefas: MIT usa 3 por dia; Ivy Lee usa 6, por ordem, sem saltar.
create table if not exists public.tarefas (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users on delete cascade,
  data       date not null,
  metodo     text not null default 'MIT' check (metodo in ('MIT', 'Ivy Lee')),
  ordem      int  not null default 1,
  tarefa     text not null,
  feito      boolean not null default false,
  area_id    uuid references public.areas on delete set null,
  created_at timestamptz not null default now()
);

-- Blocos: time blocking. Dá as horas reais por área.
create table if not exists public.blocos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users on delete cascade,
  data       date not null,
  inicio     time not null,
  fim        time not null,
  descricao  text,
  area_id    uuid references public.areas on delete set null,
  cumprido   boolean not null default false,
  created_at timestamptz not null default now()
);

-- Energia: não é o que gostaste, é com o que ficaste depois.
create table if not exists public.energia (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  data        date not null,
  actividade  text not null,
  area_id     uuid references public.areas on delete set null,
  minutos     int,
  valor       int not null check (valor between -2 and 2),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- CICLOS — uma linha por semana, mês, ciclo, ano ou década
-- ---------------------------------------------------------------------------

-- Semanal: prioridades, NICE goal, experiência, weekly review, rose/thorn/bud.
create table if not exists public.semanal (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users on delete cascade,
  semana_de          date not null,               -- a segunda-feira
  prioridade_1       text,
  prioridade_2       text,
  prioridade_3       text,
  nice_goal          text,                        -- input que controlo
  experiencia        text,
  decide_em          date,                        -- data de decisão, marcada à partida
  horas_disponiveis  numeric,
  horas_planeadas    numeric,
  dias_tematicos     text,
  nota_ideal_real    text,
  wr_inbox           boolean not null default false,
  wr_accoes          boolean not null default false,
  wr_projectos       boolean not null default false,
  wr_calendario      boolean not null default false,
  wr_talvez          boolean not null default false,
  wr_areas           boolean not null default false,
  wr_prioridades     boolean not null default false,
  rose               text,
  thorn              text,
  bud                text,
  remocao            text,                        -- via negativa: uma por semana
  play               boolean not null default false,
  power              boolean not null default false,
  people             boolean not null default false,
  descanso           boolean not null default false,
  recarga            boolean not null default false,
  realinhamento      boolean not null default false,
  burnout            text check (burnout in ('Nenhum', 'Excesso', 'Esgotamento', 'Desalinhamento')),
  decisao            text,                        -- A DECISÃO DA SEMANA
  updated_at         timestamptz not null default now(),
  unique (user_id, semana_de)
);

-- Balanço: start / stop / continue, uma linha por área por revisão.
create table if not exists public.balanco (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  data_revisao  date not null,
  area_id       uuid references public.areas on delete set null,
  continuar     text,
  parar         text,          -- a única coluna que muda alguma coisa
  comecar       text,
  created_at    timestamptz not null default now(),
  unique (user_id, data_revisao, area_id)
);

-- Mensal: um projecto estruturante, o fecho de contas, o balanço pessoal.
create table if not exists public.mensal (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  mes           date not null,        -- primeiro dia do mês
  projecto      text,
  recusei       text,                 -- o que recusei para o fazer
  contas        boolean not null default false,
  facturas      boolean not null default false,
  indicadores   boolean not null default false,
  pagamentos    boolean not null default false,
  activos       text,
  passivos      text,
  licao         text,
  updated_at    timestamptz not null default now(),
  unique (user_id, mes)
);

-- 12 Week Year: duas metas por ciclo, três no máximo.
create table if not exists public.ciclos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  nome        text not null,          -- C1, C2, ...
  comeca      date,
  acaba       date,
  meta_1      text,
  meta_2      text,
  meta_3      text,
  updated_at  timestamptz not null default now(),
  unique (user_id, nome)
);

-- A pontuação é da execução, não do resultado.
create table if not exists public.ciclo_semanas (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users on delete cascade,
  ciclo_id           uuid not null references public.ciclos on delete cascade,
  semana             int not null check (semana between 1 and 12),
  accoes_previstas   int not null default 0,
  accoes_feitas      int not null default 0,
  updated_at         timestamptz not null default now(),
  unique (user_id, ciclo_id, semana)
);

-- Anual: tema, as 3 perguntas, pre-mortem.
create table if not exists public.anual (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users on delete cascade,
  ano               int not null,
  tema              text,
  p1_bem            text,
  p1_mal            text,
  p1_construir      text,
  pm_falhou         text,
  pm_porque         text,
  pm_sinal          text,
  pm_faco           text,
  updated_at        timestamptz not null default now(),
  unique (user_id, ano)
);

-- OKRs: um objectivo por linha, resultados-chave verificáveis por outra pessoa.
create table if not exists public.okrs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  ano         int not null,
  objectivo   text not null,
  kr_1        text,
  kr_2        text,
  kr_3        text,
  estado      text check (estado in ('Por começar', 'Em curso', 'Atingido', 'Falhado', 'Abandonado')),
  created_at  timestamptz not null default now()
);

-- Década, passo 1: inventário factual, ano a ano. Nunca de memória.
create table if not exists public.decada_inventario (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  ano         int not null,
  onde_vivi   text,
  com_quem    text,
  o_que_fiz   text,
  corpo       text,
  dinheiro    text,
  aprendi     text,
  updated_at  timestamptz not null default now(),
  unique (user_id, ano)
);

-- Década, passo 2: as seis perguntas duras, uma coluna por década.
create table if not exists public.decada_respostas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  decada      int not null,             -- 1..4
  periodo     text,                     -- ex: 33-43
  pergunta    int not null check (pergunta between 1 and 6),
  resposta    text,
  updated_at  timestamptz not null default now(),
  unique (user_id, decada, pergunta)
);

-- Década, passo 3: extrair regras, não lições.
create table if not exists public.decada_regras (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  decada      int,
  licao       text,        -- a lição (inútil)
  regra       text,        -- a regra operacional (útil)
  created_at  timestamptz not null default now()
);

-- Década, passo 4: definir por restrições.
create table if not exists public.decada_restricoes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  decada      int,
  restricao   text,
  aguenta     boolean not null default false,   -- aguenta o calendário actual?
  created_at  timestamptz not null default now()
);

-- Década, passo 5: Odyssey Plans. A terceira é a que interessa.
create table if not exists public.odyssey (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  versao      int not null check (versao between 1 and 3),
  titulo      text,
  descricao   text,
  updated_at  timestamptz not null default now(),
  unique (user_id, versao)
);

-- Roda da Vida: uma medição por data por domínio, para ver a evolução.
create table if not exists public.roda_vida (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users on delete cascade,
  data_medicao   date not null,
  dominio        text not null,
  valor          int not null check (valor between 0 and 10),
  unique (user_id, data_medicao, dominio)
);

-- Regra 5/25: a lista de evitar é o produto do exercício.
create table if not exists public.ambicoes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users on delete cascade,
  numero      int not null check (numero between 1 and 25),
  ambicao     text,
  nos_cinco   boolean not null default false,
  updated_at  timestamptz not null default now(),
  unique (user_id, numero)
);

-- Matriz áreas × horizontes: as células vazias são a conclusão.
create table if not exists public.matriz (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users on delete cascade,
  data_revisao  date not null,
  area_id       uuid references public.areas on delete cascade,
  semana        boolean not null default false,
  mes           boolean not null default false,
  trimestre     boolean not null default false,
  ano           boolean not null default false,
  decada        boolean not null default false,
  updated_at    timestamptz not null default now(),
  unique (user_id, data_revisao, area_id)
);

-- ---------------------------------------------------------------------------
-- ÍNDICES — o Painel lê sempre por intervalo de datas
-- ---------------------------------------------------------------------------
create index if not exists diario_user_data_idx   on public.diario  (user_id, data desc);
create index if not exists tarefas_user_data_idx  on public.tarefas (user_id, data desc);
create index if not exists blocos_user_data_idx   on public.blocos  (user_id, data desc);
create index if not exists energia_user_data_idx  on public.energia (user_id, data desc);
create index if not exists balanco_user_data_idx  on public.balanco (user_id, data_revisao desc);
create index if not exists semanal_user_sem_idx   on public.semanal (user_id, semana_de desc);
create index if not exists okrs_user_ano_idx      on public.okrs    (user_id, ano desc);

-- ---------------------------------------------------------------------------
-- ROW LEVEL SECURITY — cada linha é de quem a escreveu, e de mais ninguém
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
  tabelas text[] := array[
    'areas', 'perfil', 'catalogo_uso',
    'diario', 'tarefas', 'blocos', 'energia',
    'semanal', 'balanco', 'mensal', 'ciclos', 'ciclo_semanas',
    'anual', 'okrs',
    'decada_inventario', 'decada_respostas', 'decada_regras',
    'decada_restricoes', 'odyssey',
    'roda_vida', 'ambicoes', 'matriz'
  ];
begin
  foreach t in array tabelas loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_owner', t);
    execute format(
      'create policy %I on public.%I
         for all
         to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))',
      t || '_owner', t
    );
  end loop;
end $$;
