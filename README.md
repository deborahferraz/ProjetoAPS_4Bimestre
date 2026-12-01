# 🧚 The Last Fairy

The Last Fairy é um jogo de ação do gênero *shoot 'em up* vertical, desenvolvido com React e Canvas. O jogador controla uma fada que precisa proteger a floresta, enfrentando inimigos e acumulando pontos durante as partidas.

A aplicação possui sistema de autenticação e ranking integrado ao Supabase, permitindo que os jogadores salvem seus recordes e acompanhem as melhores pontuações.

## Funcionalidades

- Menu inicial com opções de jogo, ranking e conquistas.
- Mecânica de jogo com movimentação, ataques e inimigos.
- Seleção de dificuldade.
- Sistema de pontuação, vidas e níveis.
- Pausa e reinício da partida.
- Possibilidade de jogar sem possuir uma conta.
- Cadastro, login e logout de usuários.
- Salvamento de recordes individuais no Supabase.
- Ranking público com as melhores pontuações.
- Proteção das páginas que exigem autenticação.
- Validação dos formulários com Zod.
- Interface adaptável para diferentes tamanhos de tela.

## Tecnologias utilizadas

- React
- JavaScript
- Vite
- HTML5 Canvas
- React Router DOM
- Supabase Auth
- Supabase Database (PostgreSQL)
- Zod

## Estrutura do projeto

```text
fadinha-floresta/
├── public/
│   └── assets/
├── src/
│   ├── components/
│   ├── context/
│   ├── game/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── schemas/
│   └── services/
├── supabase/
│   └── schema.sql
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
| `/jogar` | Tela do jogo | Público |
| `/ranking` | Ranking de jogadores | Público |
| `/conquistas` | Conquistas | Público |
| `/cadastro` | Cadastro de usuários | Público |
| `/login` | Login | Público |
| `/sair` | Encerramento da sessão | Autenticado |
| `/perfil` | Perfil e recorde individual | Autenticado |
| `/salvar` | Registro da pontuação pendente | Autenticado |

Endereços inexistentes são tratados por uma página de erro 404.

## Configuração do projeto

### Pré-requisitos

- Node.js instalado.
- npm instalado.
- Conta no Supabase.

### 1. Baixar as dependências

Na pasta raiz do projeto, execute:

```bash
npm install
```

### 2. Configurar as variáveis de ambiente

Crie uma cópia do arquivo `.env.example` com o nome `.env`.

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Abra o arquivo `.env` e informe os dados do projeto Supabase:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_PUBLISHABLE_KEY
```

Os valores devem ser obtidos no painel do Supabase, na opção Connect.

Não compartilhe o arquivo `.env` nem inclua credenciais privadas no repositório.

### 3. Preparar o banco de dados

No painel do Supabase:

1. Crie um projeto.
2. Acesse o SQL Editor.
3. Abra o arquivo `supabase/schema.sql` deste repositório.
4. Execute todo o conteúdo no SQL Editor.

O script prepara a tabela `public.scores`, os índices, as políticas de segurança (RLS) e o mecanismo de preservação do recorde individual.

A tabela utiliza o identificador do usuário autenticado (`auth.users.id`) para relacionar cada jogador à sua pontuação.

As permissões permitem:

- Consulta pública do ranking.
- Inserção de pontuações por usuários autenticados.
- Atualização somente do próprio registro.
- Preservação do recorde quando uma pontuação inferior é enviada.

### 4. Executar a aplicação

Após configurar as dependências e as variáveis de ambiente:

```bash
npm run dev
```

O Vite apresentará um endereço local para acessar a aplicação pelo navegador, normalmente:

`http://localhost:5173`

## Autenticação e pontuação

O sistema utiliza o Supabase Auth para cadastrar e autenticar os jogadores.

O jogo pode ser acessado sem uma conta. Entretanto, para registrar a pontuação no ranking, o jogador precisa se autenticar.

Quando um visitante termina uma partida e solicita salvar sua pontuação, o resultado fica temporariamente compartilhado pelo Context API. Após o login ou cadastro, a aplicação envia os dados ao Supabase.

Cada usuário possui um recorde individual. Uma pontuação inferior não substitui o recorde existente, enquanto uma pontuação superior atualiza o registro.

O ranking consulta os dados armazenados no banco e apresenta as pontuações em ordem decrescente.

## Estado compartilhado

A aplicação utiliza dois contextos:

- `AuthContext`: compartilha a sessão, os dados do usuário e as funções de autenticação.
- `PendingScoreContext`: compartilha temporariamente a pontuação que aguarda autenticação para ser registrada.

## Scripts disponíveis

Executar em desenvolvimento:

```bash
npm run dev
```

Gerar a versão de produção:

```bash
npm run build
```

Visualizar a versão compilada localmente:

```bash
npm run preview
```

## Publicação

A aplicação pode ser publicada utilizando a plataforma Vercel.

Na configuração de publicação, utilize:

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Configure também as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas variáveis de ambiente da aplicação publicada.

Após a publicação, configure a URL do domínio em Authentication → URL Configuration no Supabase.

## Controles do jogo

| Ação | Teclado | Toque |
|---|---|---|
| Movimentar | Setas / WASD | Arrastar |
| Atirar | Espaço | Automático |
| Ataque alternativo | Shift | — |
| Especial | E | — |
| Pausar | P / Esc | Botão de pausa |

## Segurança

A aplicação utiliza Row Level Security (RLS) para proteger os dados dos jogadores.

A chave utilizada no navegador é a Publishable key do Supabase. A segurança das operações de banco é garantida pelas políticas de acesso, que limitam a inserção e atualização ao próprio usuário autenticado.

Credenciais privadas e chaves Secret ou `service_role` não devem ser incluídas no código do navegador ou no repositório.