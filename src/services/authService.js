import { requireSupabase } from '../lib/supabaseClient.js';
import { getAvatar } from '../data/avatars.js';

const MESSAGES = {
  'Invalid login credentials': 'E-mail ou senha incorretos.',
  'User already registered': 'Este e-mail já está cadastrado.',
  'Email not confirmed': 'Confirme seu e-mail antes de entrar.',
};

const translate = (error) => new Error(MESSAGES[error.message] ?? error.message);

export async function signUp({ email, password, displayName }) {
  const { data, error } = await requireSupabase().auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) throw translate(error);
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
  if (error) throw translate(error);
  return data;
}

export async function signOut() {
  const { error } = await requireSupabase().auth.signOut();
  if (error) throw translate(error);
}

// Salva o avatar escolhido nos metadados da conta (null volta para a inicial do nome).
export async function updateAvatar(avatarId) {
  if (avatarId !== null && !getAvatar(avatarId)) {
    throw new Error('Avatar inválido.');
  }
  const { data, error } = await requireSupabase().auth.updateUser({
    data: { avatar: avatarId },
  });
  if (error) throw translate(error);
  return data.user;
}