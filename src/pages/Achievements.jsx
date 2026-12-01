
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  DEFAULT_PLAYER_STATS,
  fetchMyPlayerStats
} from '../services/achievementService.js';
import './Achievements.css';

const ACHIEVEMENTS = [
  {
    id: 'first',
    name: 'Primeiro voo',
    description: 'Termine sua primeira partida.',
    icon: '🪽',
    target: 1,
    getValue: (stats) => stats.games,
    getProgress: (stats) =>
      `${Math.min(stats.games, 1)} de 1 partida`,
  },
  {
    id: 'k50',
    name: 'Caçadora',
    description: 'Derrote 50 inimigos em uma única partida.',
    icon: '⚔️',
    target: 50,
    getValue: (stats) => stats.best_kills,
    getProgress: (stats) =>
      `${Math.min(stats.best_kills, 50)} de 50 inimigos`,
  },
  {
    id: 'l5',
    name: 'Floresta profunda',
    description: 'Alcance o nível 5 durante uma partida.',
    icon: '🌳',
    target: 5,
   getValue: (stats) =>
  stats.games > 0 ? stats.best_level : 0,

getProgress: (stats) =>
  stats.games > 0
    ? `Nível ${Math.min(stats.best_level, 5)} de 5`
    : '0 de 5 níveis',
  },
  {
    id: 's10k',
    name: 'Brilho estelar',
    description: 'Consiga 10.000 pontos em uma partida.',
    icon: '✨',
    target: 10000,
    getValue: (stats) => stats.best_score,
    getProgress: (stats) =>
      `${Math.min(stats.best_score, 10000).toLocaleString('pt-BR')} de 10.000 pontos`,
  },
  {
    id: 'win',
    name: 'Guardiã da floresta',
    description: 'Derrote a Comandante e proteja a floresta.',
    icon: '🐉',
    target: 1,
    getValue: (stats) => stats.wins,
    getProgress: (stats) =>
      `${Math.min(stats.wins, 1)} de 1 vitória`,
  },
];

export default function Achievements() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;

  const [stats, setStats] = useState({
    ...DEFAULT_PLAYER_STATS
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (authLoading) {
      setLoadingStats(true);
      return () => {
        active = false;
      };
    }

    // Visitantes não possuem progresso salvo.
    if (!userId) {
      setStats({ ...DEFAULT_PLAYER_STATS });
      setError('');
      setLoadingStats(false);

      return () => {
        active = false;
      };
    }

    // Limpa os dados anteriores antes de buscar outra conta.
    setStats({ ...DEFAULT_PLAYER_STATS });
    setLoadingStats(true);
    setError('');

    fetchMyPlayerStats(userId)
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.message ||
            'Não foi possível carregar suas conquistas.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingStats(false);
      });

    return () => {
      active = false;
    };
  }, [userId, authLoading]);

  const achievements = ACHIEVEMENTS.map((achievement) => {
    const rawValue =
      Number(achievement.getValue(stats)) || 0;

    const progress = Math.min(
      100,
      Math.max(0, (rawValue / achievement.target) * 100)
    );

    const unlocked =
      !loadingStats &&
      Boolean(userId) &&
      rawValue >= achievement.target;

    return {
      ...achievement,
      progress,
      unlocked,
    };
  });

  const unlockedCount = achievements.filter(
    (achievement) => achievement.unlocked
  ).length;

  const completion = Math.round(
    (unlockedCount / achievements.length) * 100
  );

  return (
    <main className="achievements-page">

      <header className="achievements-hero">
        <span className="achievements-kicker">
          ✿ Jardim das conquistas ✿
        </span>

        <h1>Conquistas</h1>

        <p>
          Suas aventuras e feitos pela proteção da floresta.
        </p>
      </header>

      {!userId && !authLoading && (
        <section className="achievements-login-notice">
          <div className="achievements-login-icon">
            🧚
          </div>

          <div className="achievements-login-copy">
            <strong>
              Suas conquistas são individuais!
            </strong>

            <p>
              Entre ou crie uma conta para salvar seu
              progresso e manter suas conquistas separadas
              das de outros jogadores.
            </p>

            <div className="achievements-login-actions">
              <Link to="/login">Entrar</Link>
              <Link to="/cadastro">Criar conta</Link>
            </div>
          </div>
        </section>
      )}

      <section
        className="achievements-overview"
        aria-label="Progresso das conquistas"
      >
        <div className="achievements-overview-icon">
          🏆
        </div>

        <div className="achievements-overview-copy">
          <div className="achievements-overview-label">
            <strong>
              {loadingStats
                ? 'Carregando conquistas...'
                : `${unlockedCount} de ${achievements.length} conquistas`}
            </strong>

            <span>
              {loadingStats ? '—' : `${completion}% concluído`}
            </span>
          </div>

          <div
            className="achievements-progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={loadingStats ? 0 : completion}
          >
            <span
              style={{
                width: `${loadingStats ? 0 : completion}%`
              }}
            />
          </div>

          <small>
            {loadingStats
              ? 'Consultando seu progresso salvo...'
              : unlockedCount === achievements.length
                ? 'Você conquistou todos os títulos. A floresta está em boas mãos!'
                : unlockedCount === 0
                  ? userId
                    ? 'Sua jornada está começando. Jogue para revelar suas primeiras conquistas!'
                    : 'Entre na sua conta para começar a registrar suas conquistas.'
                  : 'Continue explorando a floresta para desbloquear novos títulos.'}
          </small>
        </div>
      </section>

      {error && (
        <p
          className="achievements-feedback achievements-feedback-error"
          role="alert"
        >
          Não foi possível carregar as conquistas: {error}
        </p>
      )}

      <section className="achievements-section">
        <div className="achievements-section-heading">
          <div>
            <h2>Seu caminho de guardiã</h2>
            <p>
              Complete os desafios para desbloquear cada emblema.
            </p>
          </div>

          <span className="achievements-total">
            {achievements.length} desafios
          </span>
        </div>

        <div className="achievements-grid">
          {achievements.map((achievement) => (
            <article
              key={achievement.id}
              className={`achievement-card ${
                achievement.unlocked
                  ? 'is-unlocked'
                  : 'is-locked'
              }`}
            >
              <div className="achievement-icon">
                {achievement.unlocked
                  ? achievement.icon
                  : '🔒'}
              </div>

              <div className="achievement-content">
                <div className="achievement-title-row">
                  <h3>{achievement.name}</h3>

                  <span
                    className={`achievement-status ${
                      achievement.unlocked
                        ? 'status-unlocked'
                        : 'status-locked'
                    }`}
                  >
                    {loadingStats
                      ? 'Carregando'
                      : achievement.unlocked
                        ? 'Conquistada'
                        : 'Bloqueada'}
                  </span>
                </div>

                <p>{achievement.description}</p>

                <div className="achievement-progress-label">
                  <span>
                    {achievement.unlocked
                      ? 'Desafio concluído'
                      : 'Seu progresso'}
                  </span>

                  <strong>
                    {loadingStats
                      ? '—'
                      : achievement.getProgress(stats)}
                  </strong>
                </div>

                <div
                  className="achievement-progress-track"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    loadingStats
                      ? 0
                      : Math.round(achievement.progress)
                  }
                >
                  <span
                    style={{
                      width: `${
                        loadingStats ? 0 : achievement.progress
                      }%`
                    }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="achievements-bottom">
        <Link className="achievements-back" to="/">
          ← Voltar ao início
        </Link>
      </div>
    </main>
  );
}