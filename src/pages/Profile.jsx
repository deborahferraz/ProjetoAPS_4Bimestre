import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchMyRecord } from '../services/scoreService.js';
import { fetchMyPlayerStats } from '../services/achievementService.js';

function formatDate(value) {
  const date = new Date(value);
  const day = date.toLocaleDateString('pt-BR');
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${day} às ${time}`;
}

export default function Profile() {
  const { user, displayName } = useAuth();
  const [record, setRecord] = useState(undefined);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyRecord(user.id).then(setRecord).catch((e) => setError(e.message));
    // As estatísticas são complementares: se falharem, o perfil continua funcionando.
    fetchMyPlayerStats(user.id).then(setStats).catch(() => setStats(null));
  }, [user.id]);

  const initial = (displayName || '?').trim().charAt(0).toUpperCase();

  const tiles = [];
  if (record) {
    tiles.push(['🏆', 'Melhor pontuação', record.best_score.toLocaleString('pt-BR')]);
    tiles.push(['🌿', 'Nível alcançado', record.best_level]);
  }
  if (stats) {
    tiles.push(['🎮', 'Partidas', stats.games]);
    tiles.push(['👑', 'Vitórias', stats.wins]);
  }

  return (
    <section className="card profile">
      <header className="profile-header">
        <div className="profile-avatar" aria-hidden="true">{initial}</div>
        <div className="profile-id">
          <span className="eyebrow profile-eyebrow">Guardiã da floresta</span>
          <h1 className="profile-name">{displayName}</h1>
          <p className="profile-email">{user.email}</p>
        </div>
      </header>

      {error && <p className="error">{error}</p>}
      {record === undefined && !error && <p className="profile-note">Carregando recorde...</p>}

      {record === null && (
        <div className="profile-empty">
          <p>Você ainda não registrou nenhuma pontuação.</p>
          <p>Jogue uma partida e seu recorde aparecerá aqui e no ranking!</p>
        </div>
      )}

      {tiles.length > 0 && (
        <div className="profile-stats">
          {tiles.map(([icon, label, value]) => (
            <div className="profile-stat" key={label}>
              <span className="profile-stat-icon" aria-hidden="true">{icon}</span>
              <strong>{value}</strong>
              <span className="profile-stat-label">{label}</span>
            </div>
          ))}
        </div>
      )}

      {record && (
        <p className="profile-note">Recorde registrado em {formatDate(record.updated_at)}</p>
      )}

      <div className="profile-actions">
        <Link className="btn-leaf" to="/jogar">Jogar</Link>
        <Link className="btn-pill" to="/ranking">Ver ranking</Link>
        <Link className="btn-pill" to="/conquistas">Conquistas</Link>
      </div>
    </section>
  );
}