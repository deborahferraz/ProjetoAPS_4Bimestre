import { requireSupabase } from '../lib/supabaseClient.js';

export async function fetchRanking(limit = 20) {
  const { data, error } = await requireSupabase()
    .from('scores')
    .select('display_name, best_score, best_level, updated_at')
    .order('best_score', { ascending: false })
    .order('updated_at', { ascending: true })
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function fetchMyRecord(userId) {
  const { data, error } = await requireSupabase()
    .from('scores')
    .select('display_name, best_score, best_level, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function submitScore({ userId, displayName, score, level }) {
  const current = await fetchMyRecord(userId);
  if (current && current.best_score >= score) return { updated: false, record: current };

  const { data, error } = await requireSupabase()
    .from('scores')
    .upsert({
      user_id: userId,
      display_name: displayName,
      best_score: score,
      best_level: level,
      updated_at: new Date().toISOString(),
    })
    .select('display_name, best_score, best_level, updated_at')
    .single();
  if (error) throw error;
  return { updated: true, record: data };
}
