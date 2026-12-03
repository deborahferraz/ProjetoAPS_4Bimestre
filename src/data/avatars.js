// Avatares disponíveis. Só o "id" é guardado na conta (metadados do Supabase Auth).
// Para adicionar um novo, inclua mais um item nesta lista.
export const AVATARS = [
  { id: 'fada',       label: 'Fadinha',     src: '/assets/fada-menu.png', bg: 'radial-gradient(circle at 30% 25%, #2f8a34, #164a1c)' },
  { id: 'flor',       label: 'Flor',        emoji: '🌸', bg: 'radial-gradient(circle at 30% 25%, #ffb3cf, #c2477d)' },
  { id: 'borboleta',  label: 'Borboleta',   emoji: '🦋', bg: 'radial-gradient(circle at 30% 25%, #8fd8ff, #2f6fb5)' },
  { id: 'cogumelo',   label: 'Cogumelo',    emoji: '🍄', bg: 'radial-gradient(circle at 30% 25%, #ff9a8a, #a83232)' },
  { id: 'folha',      label: 'Folha',       emoji: '🌿', bg: 'radial-gradient(circle at 30% 25%, #9be36a, #2c7a2f)' },
  { id: 'joaninha',   label: 'Joaninha',    emoji: '🐞', bg: 'radial-gradient(circle at 30% 25%, #ffd36b, #c27a14)' },
  { id: 'lua',        label: 'Lua',         emoji: '🌙', bg: 'radial-gradient(circle at 30% 25%, #b9a8ff, #4a3a9e)' },
  { id: 'coruja',     label: 'Coruja',      emoji: '🦉', bg: 'radial-gradient(circle at 30% 25%, #d9b48a, #6b4a2a)' },
];

// Retorna o avatar correspondente ao id, ou undefined se não existir
// (nesse caso a interface mostra a inicial do nome).
export function getAvatar(id) {
  return AVATARS.find((avatar) => avatar.id === id);
}
