# 🧚 The Last Fairy

The Last Fairy é um jogo de ação do gênero *shoot 'em up* vertical, desenvolvido com React e HTML5 Canvas. O jogador controla uma fada que precisa proteger a floresta, enfrentando inimigos, subindo de nível e, ao final, derrotando a Comandante da Floresta.

O projeto foi desenvolvido para as disciplinas de **Análise e Projeto de Sistemas (APS)** e **Desenvolvimento Web 2 (DW2)** do Técnico Integrado em Informática para a Internet da UTFPR – Campus Campo Mourão. A aplicação possui autenticação e ranking compartilhado integrados ao Supabase.

## 🌐 Aplicação publicada

**Endereço:** https://projeto-aps-4-bimestre.vercel.app

**Repositório:** https://github.com/deborahferraz/ProjetoAPS_4Bimestre

## 👥 Equipe

- Deborah Ferraz Pontes
- Kaio Mangolin Fernandes

## Funcionalidades

**Jogo (APS)**

- Menu inicial com acesso ao jogo, às configurações, às conquistas e ao ranking.
- Mecânica completa de movimentação, tiros, tiro alternativo, poder especial e inimigos.
- Sistema de pontuação, vidas e níveis, com chefe final.
- Estados de jogo: em andamento, pausa, vitória e derrota (game over).
- Tutorial de controles exibido na primeira partida.
- Feedback visual: HUD com pontuação, vidas, nível e energia, além de mensagens durante a partida.
- Reinício sem recarregar a página e retorno ao menu.
- Interface responsiva, com controle por toque em dispositivos móveis.
- Extras: níveis de dificuldade (fácil, normal e difícil), sistema de conquistas e tema claro/escuro com ajuste de brilho.

**Requisitos técnicos (DW2)**

- Aplicação em React, organizada em páginas e componentes.
- Navegação por rotas com React Router, sem recarregar a página.
- Página 404 para endereços inexistentes.
- Cadastro, login e logout com Supabase Auth, com sessão mantida ao recarregar.
- Possibilidade de jogar sem conta; a conta é exigida apenas para registrar a pontuação.
- Pontuação pendente mantida em memória (Context API) durante o fluxo de login ou cadastro.
- Recorde individual salvo no Supabase e ranking público ordenado.
- Políticas de segurança (RLS) no banco de dados.
- Formulários controlados com validação feita com Zod.
- Perfil do jogador com escolha de avatar, guardada nos metadados da conta no Supabase Auth (sem tabela adicional).

## Tecnologias utilizadas

- React 18
- JavaScript (ES Modules)
- Vite
- HTML5 Canvas
- React Router DOM 6
- Supabase Auth
- Supabase Database (PostgreSQL)
- Zod
- Vercel (publicação)

## Estrutura do projeto

```text
fadinha-floresta/
├── public/
│   └── assets/            # imagens e sprites do jogo
├── src/
│   ├── components/        # Layout, Hud, GameOverPanel, FormField, Avatar, ProtectedRoute...
│   ├── context/           # AuthContext e PendingScoreContext
│   ├── data/              # lista de avatares
│   ├── game/              # engine do jogo, inimigos e sprites
│   ├── hooks/             # useZodForm
│   ├── lib/               # cliente do Supabase
│   ├── pages/             # telas da aplicação
│   ├── schemas/           # schemas Zod
│   └── services/          # acesso ao Supabase (auth, ranking e conquistas)
├── supabase/
│   └── schema.sql         # tabelas, políticas (RLS), trigger e função
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── README.md
```

## Rotas da aplicação

| Rota | Descrição | Acesso |
|---|---|---|
| `/` | Menu inicial | Público |
| `/configuracoes` | Dificuldade, tema e brilho | Público |
| `/jogar` | Tela do jogo | Público |
| `/ranking` | Ranking de jogadores | Público |
| `/conquistas` | Conquistas | Público (progresso só com conta) |
| `/cadastro` | Cadastro de usuários | Público |
| `/login` | Login | Público |
| `/sair` | Encerramento da sessão | Público (encerra a sessão, se houver) |
| `/perfil` | Perfil, avatar e recorde individual | Autenticado |
| `/salvar` | Registro da pontuação pendente | Autenticado |
| `*` | Página 404 | Público |

Quem tenta acessar `/perfil` ou `/salvar` sem estar logado é redirecionado para `/login`.

## Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior e npm.
- Uma conta gratuita no [Supabase](https://supabase.com/).

### 1. Instalar as dependências

Na pasta raiz do projeto:

```bash
npm install
```

### 2. Configurar as variáveis de ambiente

Copie o arquivo de exemplo para `.env`.

Linux/macOS:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edite o `.env` com os dados do seu projeto Supabase:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_PUBLISHABLE_KEY
```

| Variável | Descrição |
|---|---|
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave pública (*publishable/anon*) do projeto |

Os valores ficam no painel do Supabase, na opção **Connect** (ou em *Project Settings → API*).

> Use **somente** a chave pública. Nunca coloque as chaves `secret` ou `service_role` no código ou no `.env` deste projeto. O arquivo `.env` está no `.gitignore` e não deve ser enviado ao GitHub.

### 3. Preparar o banco de dados (tabelas e políticas)

1. Crie um projeto no Supabase.
2. Abra o **SQL Editor**.
3. Copie todo o conteúdo do arquivo [`supabase/schema.sql`](supabase/schema.sql) deste repositório.
4. Execute o script.

O script é seguro para rodar mais de uma vez e cria:

**Tabela `public.scores`** (recorde de cada jogador, um registro por usuário)

| Coluna | Descrição |
|---|---|
| `user_id` | Chave primária, referência a `auth.users(id)` |
| `display_name` | Nome exibido no ranking (3 a 20 caracteres) |
| `best_score` | Melhor pontuação |
| `best_level` | Nível alcançado no recorde |
| `updated_at` | Data do recorde |

Políticas de acesso (RLS):

- **Leitura:** pública, para qualquer pessoa consultar o ranking.
- **Inserção:** apenas usuários autenticados, e somente com o próprio `user_id`.
- **Atualização:** apenas o dono do registro.
- **Trigger `keep_best_score`:** impede que uma pontuação menor substitua o recorde existente, mesmo que a requisição seja feita diretamente na API.

**Tabela `public.player_stats`** (estatísticas usadas nas conquistas)

- Guarda partidas, vitórias, melhor pontuação, melhor nível e máximo de inimigos derrotados.
- Cada jogador só consegue ler as próprias estatísticas.
- A escrita é feita exclusivamente pela função `record_player_game`, executável somente por usuários autenticados, que usa `auth.uid()` para identificar o dono.

### 4. Configurar a autenticação no Supabase

Em **Authentication**:

- Mantenha o provedor **Email** habilitado.
- Em *Providers → Email*, a opção **Confirm email** define se o cadastro exige confirmação por e-mail. Com ela ativada, a pessoa precisa confirmar o e-mail antes de entrar, e a pontuação pendente (que fica só em memória) não é mantida entre o cadastro e o login. Para demonstração, recomenda-se desativá-la ou usar uma conta já criada.
- Em *URL Configuration*, informe a URL da aplicação publicada (e `http://localhost:5173` para desenvolvimento).

### 5. Executar

```bash
npm run dev
```

O Vite informará o endereço local, normalmente `http://localhost:5173`.

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção na pasta `dist` |
| `npm run preview` | Visualiza localmente a versão compilada |

## Fluxo de autenticação e pontuação

1. A pessoa pode jogar sem conta.
2. Ao final da partida, a tela de resultado mostra a pontuação. Se a pessoa estiver logada, o recorde e o progresso das conquistas são **salvos automaticamente** no Supabase. Se for visitante, aparece o botão **Entrar e salvar**.
3. Se não houver sessão, a pontuação é guardada **apenas em memória**, no `PendingScoreContext`, e a pessoa é levada ao login ou cadastro. Nada é gravado no navegador.
4. Depois de autenticada, a pessoa é redirecionada para `/salvar`, que envia a pontuação ao Supabase associada à conta e ao nome de exibição.
5. Cada jogador tem um único registro. Uma pontuação **maior** atualiza o recorde; uma **menor ou igual** não altera o registro existente. Isso é verificado no serviço e também garantido no banco pelo trigger.
6. O ranking consulta a tabela `scores`, ordenando por pontuação (decrescente) e, em caso de empate, por quem alcançou primeiro.

O ranking exibe apenas o nome de exibição escolhido no cadastro; o e-mail nunca é mostrado publicamente.

## Estado compartilhado (Context API)

- `AuthContext`: sessão, usuário, nome de exibição, avatar e funções de login, cadastro, logout e troca de avatar, usadas pelo layout, pelas rotas protegidas, pelo jogo e pelas telas de perfil e conquistas.
- `PendingScoreContext`: pontuação que aguarda autenticação para ser registrada, mantida somente em memória.

## Validação de formulários

Os formulários de cadastro e login usam campos controlados e schemas Zod (`src/schemas/authSchemas.js`), com mensagens exibidas junto de cada campo:

- E-mail obrigatório e válido.
- Senha com no mínimo 6 caracteres.
- Nome de exibição com 3 a 20 caracteres (letras, números, espaço, `_` e `-`).
- Confirmação de senha igual à senha.

## Armazenamento local

O `localStorage` é usado apenas para preferências da interface (tema, brilho, dificuldade e se o tutorial já foi exibido). **Pontuações, recordes e ranking não são armazenados localmente**: ficam exclusivamente no Supabase.

## Publicação

A aplicação é publicada na Vercel:

1. Importe o repositório do GitHub na Vercel.
2. Configure: Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist`.
3. Em *Environment Variables*, defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Após a publicação, adicione a URL do domínio em *Authentication → URL Configuration* no Supabase.

O arquivo `vercel.json` redireciona todas as rotas para `index.html`, permitindo recarregar a página em qualquer rota da aplicação.

## Controles do jogo

| Ação | Teclado | Toque |
|---|---|---|
| Movimentar | Setas / WASD | Arrastar |
| Atirar | Espaço | Automático |
| Tiro alternativo | Shift | — |
| Poder especial | E | — |
| Pausar | P / Esc | Botão de pausa |

## Segurança

- O banco usa Row Level Security: leitura pública do ranking e escrita limitada ao usuário autenticado correspondente.
- O navegador usa apenas a chave pública do Supabase. A segurança das operações depende das políticas do banco.
- Chaves `secret` ou `service_role` nunca devem ser incluídas no código nem no repositório.
- O arquivo `.env` é ignorado pelo Git; o repositório contém apenas o `.env.example`, sem credenciais.

## Roteiro de demonstração

1. Navegar pelo menu, ranking, conquistas, login e cadastro; acessar uma URL inexistente para ver a página 404.
2. Jogar sem conta até o fim da partida e clicar em **Entrar e salvar**.
3. Criar uma conta (ou entrar) e verificar que a pontuação pendente é registrada.
4. Consultar o ranking e confirmar que o nome exibido é o de exibição, sem e-mail.
5. Recarregar a página e abrir a aplicação em outro navegador para confirmar que o recorde continua salvo e que a sessão se mantém.
6. Jogar de novo com pontuação menor (o recorde não muda) e depois com pontuação maior (o recorde é atualizado).
7. Acessar `/perfil` logado, trocar o avatar e fazer logout; tentar abrir `/perfil` sem sessão e ver o redirecionamento para o login.