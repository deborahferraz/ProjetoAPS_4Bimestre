create table if not exists public.scores (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 3 and 20),
  best_score   integer not null check (best_score >= 0),
  best_level   integer not null default 1,
  updated_at   timestamptz not null default now()
);

create index if not exists scores_rank_idx on public.scores (best_score desc, updated_at asc);

alter table public.scores enable row level security;

drop policy if exists "ranking publico" on public.scores;
drop policy if exists "inserir proprio" on public.scores;
drop policy if exists "atualizar proprio" on public.scores;

create policy "ranking publico" on public.scores
  for select to anon, authenticated using (true);

create policy "inserir proprio" on public.scores
  for insert to authenticated with check (auth.uid() = user_id);

create policy "atualizar proprio" on public.scores
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.keep_best_score()
returns trigger language plpgsql as $$
begin
  if new.best_score < old.best_score then
    new.best_score := old.best_score;
    new.best_level := old.best_level;
    new.updated_at := old.updated_at;
  end if;
  return new;
end $$;

drop trigger if exists trg_keep_best on public.scores;
create trigger trg_keep_best before update on public.scores
  for each row execute function public.keep_best_score();


-- Permissões de acesso à tabela scores
REVOKE ALL ON TABLE public.scores FROM anon, authenticated;

-- Visitantes e usuários podem consultar o ranking
GRANT SELECT ON TABLE public.scores TO anon, authenticated;

-- Somente usuários autenticados podem registrar e atualizar pontuações
GRANT INSERT, UPDATE ON TABLE public.scores TO authenticated;


-- =========================================
-- ESTATÍSTICAS INDIVIDUAIS DAS CONQUISTAS
-- =========================================

CREATE TABLE IF NOT EXISTS public.player_stats (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  games INTEGER NOT NULL DEFAULT 0 CHECK (games >= 0),
  wins INTEGER NOT NULL DEFAULT 0 CHECK (wins >= 0),
  best_score INTEGER NOT NULL DEFAULT 0 CHECK (best_score >= 0),
  best_level INTEGER NOT NULL DEFAULT 1 CHECK (best_level >= 1),
  best_kills INTEGER NOT NULL DEFAULT 0 CHECK (best_kills >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;

-- Cada jogador pode consultar somente suas estatísticas.
DROP POLICY IF EXISTS "consultar próprias estatísticas"
ON public.player_stats;

CREATE POLICY "consultar próprias estatísticas"
ON public.player_stats
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- A gravação será feita exclusivamente pela função SQL.
REVOKE ALL ON TABLE public.player_stats FROM anon, authenticated;

GRANT SELECT ON TABLE public.player_stats TO authenticated;

-- Registra uma partida na conta autenticada.
CREATE OR REPLACE FUNCTION public.record_player_game(
  p_score INTEGER,
  p_level INTEGER,
  p_kills INTEGER,
  p_victory BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_score INTEGER := GREATEST(COALESCE(p_score, 0), 0);
  v_level INTEGER := GREATEST(COALESCE(p_level, 1), 1);
  v_kills INTEGER := GREATEST(COALESCE(p_kills, 0), 0);
  v_win INTEGER := CASE WHEN COALESCE(p_victory, false) THEN 1 ELSE 0 END;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'É necessário estar autenticado.';
  END IF;

  INSERT INTO public.player_stats AS current_stats (
    user_id,
    games,
    wins,
    best_score,
    best_level,
    best_kills,
    updated_at
  )
  VALUES (
    v_user_id,
    1,
    v_win,
    v_score,
    v_level,
    v_kills,
    NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    games = current_stats.games + 1,
    wins = current_stats.wins + EXCLUDED.wins,
    best_score = GREATEST(current_stats.best_score, EXCLUDED.best_score),
    best_level = GREATEST(current_stats.best_level, EXCLUDED.best_level),
    best_kills = GREATEST(current_stats.best_kills, EXCLUDED.best_kills),
    updated_at = NOW();
END;
$function$;

-- Somente usuários autenticados podem executar a função.
REVOKE ALL ON FUNCTION public.record_player_game(
  INTEGER, INTEGER, INTEGER, BOOLEAN
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.record_player_game(
  INTEGER, INTEGER, INTEGER, BOOLEAN
) TO authenticated;