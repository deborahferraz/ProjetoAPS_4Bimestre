import { requireSupabase } from '../lib/supabaseClient.js';

export const DEFAULT_PLAYER_STATS = {
  games: 0,
  wins: 0,
  best_score: 0,
  best_level: 1,
  best_kills: 0,
};

// Busca somente as estatísticas da conta autenticada.
export async function fetchMyPlayerStats(userId) {
  if (!userId) return { ...DEFAULT_PLAYER_STATS };

  const { data, error } = await requireSupabase()
    .from('player_stats')
    .select('games, wins, best_score, best_level, best_kills')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;

  return {
    ...DEFAULT_PLAYER_STATS,
    ...(data ?? {}),
  };
}

// Registra uma partida na conta atual.
export async function recordPlayerGame(result = {}) {
  const score = Math.max(0, Math.floor(Number(result.score) || 0));
  const level = Math.max(1, Math.floor(Number(result.level) || 1));
  const kills = Math.max(0, Math.floor(Number(result.kills) || 0));

  const { error } = await requireSupabase().rpc(
    'record_player_game',
    {
      p_score: score,
      p_level: level,
      p_kills: kills,
      p_victory: Boolean(result.victory),
    }
  );

  if (error) throw error;
}