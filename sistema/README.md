# Sistema

O ficheiro *Sistema.xlsx* transformado em aplicação: **PWA em React, dados e
autenticação no Supabase, alojada na Vercel**. Instala-se no telemóvel a partir
do browser — sem App Store, sem revisão, sem esperar por ninguém.

O princípio do ficheiro original mantém-se: **cada registo tem data e acumula.
Nada se escreve por cima.**

## Porquê assim

A alternativa era não ter servidor nenhum — tudo em IndexedDB no telemóvel, com
exportação para CSV. Mais simples de montar e mais frágil de viver: limpar o
browser apaga anos de registos, e um segundo aparelho começa do zero.

Com Supabase os dados estão em Postgres: sobrevivem ao telemóvel, abrem-se em
qualquer aparelho, e ficam disponíveis em SQL directo se um dia isto tiver de
ser cruzado com outra coisa. O preço é ter de criar um projecto Supabase — cinco
minutos, uma vez.

O que se perderia com o Supabase sozinho — funcionar sem rede — está resolvido:
ver **Sem rede** mais abaixo.

## Os separadores

| Ecrã | O que lá está |
|---|---|
| **Hoje** | O sapo, energia do dia, bloqueador, fecho da noite. Tarefas (MIT ou Ivy Lee), blocos de tempo e auditoria de energia. |
| **Semana** | As 3 prioridades, NICE goal, a experiência, regra dos 60%, weekly review, rose/thorn/bud, remoção, energizadores, a decisão da semana, e o balanço start/stop/continue por área. |
| **Painel** | Escolhe-se o intervalo e lê-se o resto: execução no período, e **onde o tempo foi vs onde a energia foi**, área a área. |
| **Ciclos** | Mês (projecto estruturante, fecho de contas, balanço pessoal), ciclos de 12 semanas com execução semanal, e o ano (tema, as 3 perguntas, pre-mortem, OKRs). |
| **Longo** | Áreas e o seu padrão de qualidade, Roda da Vida, matriz áreas × horizontes, a revisão de década em cinco passos, vida em semanas, regra 5/25 e as 45 técnicas do catálogo. |

O Painel é o único ecrã que não se preenche: lê tudo o resto e cruza as horas
dos blocos com o saldo dos registos de energia. Quando a área com mais horas não
é a área que mais dá energia, diz-o.

## Montar

### 1. Supabase

1. Criar um projecto em [supabase.com](https://supabase.com) (o plano gratuito chega).
2. **SQL Editor → New query**, colar o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e correr.
   Cria as tabelas e liga o Row Level Security: cada linha fica visível só a quem a escreveu.
3. **Project Settings → API**: copiar o *Project URL* e a chave *anon public*.

Para receber um código de seis dígitos em vez de (ou além de) uma ligação —
melhor no telemóvel, porque não obriga a sair da aplicação — ir a
**Authentication → Emails → Magic Link** e juntar `{{ .Token }}` ao modelo.
Sem isso a entrada por ligação continua a funcionar.

### 2. Local

```bash
cd sistema
npm install
cp .env.example .env.local     # e preencher com o URL e a chave anon
npm run dev
```

### 3. Vercel

Importar o repositório e, nas definições do projecto:

- **Root Directory:** `sistema`
- **Environment Variables:** `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`

As variáveis entram no build, por isso mudá-las obriga a um novo deploy.
O `vercel.json` já trata do resto (framework, rewrites do router, cache).

Voltar a Supabase → **Authentication → URL Configuration** e pôr o domínio da
Vercel em *Site URL* e em *Redirect URLs*, senão a ligação do email não volta
para a aplicação.

### 4. Instalar no telemóvel

Abrir o endereço no browser e escolher **Adicionar ao ecrã principal**
(iOS: Partilhar → Adicionar ao Ecrã Principal; Android: menu → Instalar).
Fica com ícone próprio e abre sem barra de endereço.

## Sem rede

O service worker guarda a aplicação, por isso ela abre sem rede. Por cima disso:

- **Leituras** — o último resultado de cada consulta fica em `localStorage`. Sem
  rede, os ecrãs mostram o que já tinham em vez de aparecerem vazios.
- **Escritas** — vão para uma fila local e seguem quando a rede volta. Escrever
  nunca espera pelo servidor. O canto do cabeçalho diz sempre em que pé está:
  *sincronizado*, *N por enviar*, *sem rede*.
- **Conflitos** — as tabelas com chave natural (um dia, uma semana, um mês, um
  ano) resolvem por essa chave, não por id. O mesmo dia escrito em dois
  aparelhos dá uma linha, não duas.

Quem ganha, ganha sempre o último a sincronizar. Para um sistema de registo
pessoal chega; não é feito para escrita simultânea a sério.

## Privacidade

A chave `anon` é pública por desenho — vai no JavaScript e qualquer pessoa a vê.
Quem protege os dados é o **Row Level Security**: as políticas em `schema.sql`
comparam `user_id` com `auth.uid()` em cada linha, em cada leitura e em cada
escrita. Sem sessão não se lê nada; com sessão lê-se só o que é próprio.

Ao sair, o cache local é apagado do aparelho.

## Estrutura

```
sistema/
  supabase/schema.sql      tabelas, índices e políticas RLS
  src/
    lib/
      supabase.ts          cliente
      sessao.tsx           sessão e entrada por email
      sinc.tsx             motor de sincronização (a fila)
      dados.ts             useColeccao / useLinhaUnica
      local.ts             cache e fila em localStorage
      areas.tsx            as áreas, partilhadas por todos os ecrãs
      datas.ts, tipos.ts
    ecras/                 um ficheiro por separador
    componentes/           campos, cartões, cabeçalho
    dados/catalogo.ts      as 45 técnicas
  estilos.css              folha única, escuro e claro
```

## Nota de quem construiu isto

45 técnicas dão sensação de sistema e nenhuma prática. Se ao fim de um mês só o
**Hoje** e o **Semana** tiverem letra dentro, esses dois são o sistema — o resto
é referência.
