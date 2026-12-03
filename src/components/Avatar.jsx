import { getAvatar } from '../data/avatars.js';

// Bolinha do perfil: mostra o avatar escolhido ou, se não houver, a inicial do nome.
export default function Avatar({ id, name, className = '' }) {
  const avatar = getAvatar(id);
  const initial = (name || '?').trim().charAt(0).toUpperCase();

  return (
    <span
      className={`avatar ${className}`}
      style={avatar ? { background: avatar.bg } : undefined}
      aria-hidden="true"
    >
      {avatar?.src ? <img src={avatar.src} alt="" /> : avatar ? avatar.emoji : initial}
    </span>
  );
}