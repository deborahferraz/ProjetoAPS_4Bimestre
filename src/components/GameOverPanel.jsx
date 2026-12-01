import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePendingScore } from '../context/PendingScoreContext.jsx';
import { supabase } from '../lib/supabaseClient.js';
import { submitScore } from '../services/scoreService.js';
import { recordPlayerGame } from '../services/achievementService.js';

export default function GameOverPanel({ result, onRestart }) {
  const { user, displayName, loading: authLoading } = useAuth();
  const { setPendingScore } = usePendingScore();

  const navigate = useNavigate();
  const processedResult = useRef(null);

  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');
  const [achievementMsg, setAchievementMsg] = useState('');

  // Salva as estatísticas somente na conta autenticada.
  useEffect(() => {
    if (
      !result ||
      authLoading ||
      processedResult.current === result
    ) return;

    processedResult.current = result;

    // Visitante não registra conquistas.
    if (!user) return;

    recordPlayerGame(result)
      .then(() => {
        setAchievementMsg(
          '🌸 Progresso das conquistas atualizado!'
        );
      })
      .catch((error) => {
        setAchievementMsg(
          `Não foi possível atualizar as conquistas: ${error.message}`
        );
      });

  }, [result, user, authLoading]);

  const save = async () => {
    if (!user) {
      // Guarda a partida temporariamente até o login.
      setPendingScore({
        score: result.score,
        level: result.level,
        kills: result.kills ?? 0,
        victory: Boolean(result.victory),
        time: result.time ?? 0,
      });

      navigate('/login', {
        state: { from: '/salvar' }
      });

      return;
    }

    setStatus('saving');

    try {
      const { updated, record } = await submitScore({
        userId: user.id,
        displayName,
        score: result.score,
        level: result.level,
      });

      setMsg(
        updated
          ? '🏆 Novo recorde salvo!'
          : `Seu recorde continua sendo ${record.best_score}.`
      );

      setStatus('done');

    } catch (error) {
      setMsg(error.message);
      setStatus('error');
    }
  };

  const stats = [
    ['Pontuação', result.score],
    ['Nível', result.level],
    ['Inimigos', result.kills ?? 0],
    ['Tempo', `${result.time ?? 0}s`],
  ];

  return (
    <div className="overlay">
      <div className="gameover">
        <div className="frame">
          <span className="eyebrow">
            {result.victory ? 'Vitória' : 'Game Over'}
          </span>

          <h2 className="go-title">
            {result.victory
              ? 'A floresta está salva!'
              : 'A guardiã caiu...'}
          </h2>

          <div className="go-stats">
            {stats.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>

          {achievementMsg && (
            <p
              className={
                achievementMsg.startsWith('Não foi')
                  ? 'error'
                  : 'ok'
              }
            >
              {achievementMsg}
            </p>
          )}

          {msg && (
            <p className={status === 'error' ? 'error' : 'ok'}>
              {msg}
            </p>
          )}

          <div className="go-actions">
            <Link className="btn-pill" to="/ranking">
              Ranking
            </Link>

            <Link className="btn-pill" to="/">
              Início
            </Link>

            {supabase && status !== 'done' && (
              <button
                className="btn-pill"
                onClick={save}
                disabled={status === 'saving'}
              >
                {status === 'saving'
                  ? 'Salvando...'
                  : user
                    ? 'Salvar recorde'
                    : 'Entrar e salvar'}
              </button>
            )}
          </div>
        </div>

        <button className="btn-leaf" onClick={onRestart}>
          ↻ Jogar novamente
        </button>
      </div>
    </div>
  );
}