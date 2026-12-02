import { useCallback, useEffect, useRef, useState } from 'react';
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

  // Evita salvar a mesma partida mais de uma vez.
  const processedResult = useRef(null);
  // Guardam o que já foi gravado, para uma nova tentativa não duplicar dados.
  const scoreSaved = useRef(false);
  const statsSaved = useRef(false);

  // idle | saving | done | error
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');
  const [achievementMsg, setAchievementMsg] = useState('');
  const [achievementError, setAchievementError] = useState(false);

  // Grava o recorde e as estatísticas das conquistas na conta autenticada.
  const persistResult = useCallback(async () => {
    if (!user) return;

    setStatus('saving');
    setMsg('Salvando sua pontuação...');

    const [scoreResult, statsResult] = await Promise.allSettled([
      scoreSaved.current
        ? Promise.resolve(null)
        : submitScore({
            userId: user.id,
            displayName,
            score: result.score,
            level: result.level,
          }),
      statsSaved.current
        ? Promise.resolve(null)
        : recordPlayerGame(result),
    ]);

    let hasError = false;

    if (scoreResult.status === 'fulfilled') {
      if (scoreResult.value) {
        scoreSaved.current = true;
        const { updated, record } = scoreResult.value;
        setMsg(
          updated
            ? '🏆 Novo recorde salvo no ranking!'
            : `Seu recorde continua sendo ${record.best_score}.`
        );
      }
    } else {
      hasError = true;
      setMsg(
        `Não foi possível salvar a pontuação: ${
          scoreResult.reason?.message ?? 'erro desconhecido'
        }`
      );
    }

    if (statsResult.status === 'fulfilled') {
      if (!statsSaved.current) {
        statsSaved.current = true;
        setAchievementMsg('🌸 Progresso das conquistas atualizado!');
        setAchievementError(false);
      }
    } else {
      hasError = true;
      setAchievementMsg(
        `Não foi possível atualizar as conquistas: ${
          statsResult.reason?.message ?? 'erro desconhecido'
        }`
      );
      setAchievementError(true);
    }

    setStatus(hasError ? 'error' : 'done');
  }, [user, displayName, result]);

  // Usuário logado: a partida é salva automaticamente ao terminar.
  useEffect(() => {
    if (!result || authLoading || !user) return;
    if (processedResult.current === result) return;

    processedResult.current = result;
    scoreSaved.current = false;
    statsSaved.current = false;
    persistResult();
  }, [result, user, authLoading, persistResult]);

  // Visitante: guarda a partida em memória e leva ao login/cadastro.
  const loginToSave = () => {
    setPendingScore({
      score: result.score,
      level: result.level,
      kills: result.kills ?? 0,
      victory: Boolean(result.victory),
      time: result.time ?? 0,
    });

    navigate('/login', { state: { from: '/salvar' } });
  };

  const stats = [
    ['Pontuação', result.score],
    ['Nível', result.level],
    ['Inimigos', result.kills ?? 0],
    ['Tempo', `${result.time ?? 0}s`],
  ];

  const saving = status === 'saving';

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

          {user && msg && (
            <p className={status === 'error' ? 'error' : 'ok'}>{msg}</p>
          )}

          {user && achievementMsg && (
            <p className={achievementError ? 'error' : 'ok'}>
              {achievementMsg}
            </p>
          )}

          {!user && !authLoading && supabase && (
            <p className="ok">
              Entre ou cadastre-se para registrar sua pontuação no ranking.
            </p>
          )}

          <div className="go-actions">
            {/* Enquanto salva, o ranking fica desativado para não mostrar dados antigos. */}
            {saving ? (
              <button className="btn-pill" disabled>
                Ranking
              </button>
            ) : (
              <Link className="btn-pill" to="/ranking">
                Ranking
              </Link>
            )}

            <Link className="btn-pill" to="/">
              Início
            </Link>

            {supabase && !user && !authLoading && (
              <button className="btn-pill" onClick={loginToSave}>
                Entrar e salvar
              </button>
            )}

            {user && status === 'error' && (
              <button className="btn-pill" onClick={persistResult}>
                Tentar salvar novamente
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