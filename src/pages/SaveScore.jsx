import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePendingScore } from '../context/PendingScoreContext.jsx';
import { submitScore } from '../services/scoreService.js';
import { recordPlayerGame } from '../services/achievementService.js';

export default function SaveScore() {
  const { user, displayName } = useAuth();

  const {
    pendingScore,
    clearPendingScore
  } = usePendingScore();

  const [msg, setMsg] = useState(
    pendingScore
      ? 'Salvando pontuação e progresso...'
      : 'Nenhuma pontuação pendente.'
  );

  const [error, setError] = useState(false);
  const sent = useRef(false);

  useEffect(() => {
    if (!pendingScore || !user?.id || sent.current) return;

    sent.current = true;

    async function savePendingResult() {
      const results = await Promise.allSettled([
        submitScore({
          userId: user.id,
          displayName,
          score: pendingScore.score,
          level: pendingScore.level,
        }),
        recordPlayerGame(pendingScore),
      ]);

      const messages = [];
      let hasError = false;

      const scoreResult = results[0];

      if (scoreResult.status === 'fulfilled') {
        const { updated, record } = scoreResult.value;

        messages.push(
          updated
            ? `🏆 Recorde de ${record.best_score} pontos salvo!`
            : `Seu recorde continua sendo ${record.best_score}.`
        );
      } else {
        hasError = true;

        messages.push(
          `Não foi possível salvar o recorde: ${
            scoreResult.reason?.message ?? 'erro desconhecido'
          }.`
        );
      }

      const statsResult = results[1];

      if (statsResult.status === 'fulfilled') {
        messages.push(
          '🌸 Progresso das conquistas registrado na sua conta!'
        );
      } else {
        hasError = true;

        messages.push(
          `Não foi possível registrar as conquistas: ${
            statsResult.reason?.message ?? 'erro desconhecido'
          }.`
        );
      }

      setError(hasError);
      setMsg(messages.join(' '));
      clearPendingScore();
    }

    savePendingResult().catch((err) => {
      setError(true);
      setMsg(
        err.message || 'Não foi possível salvar os dados da partida.'
      );
      clearPendingScore();
    });

  }, [pendingScore, user, displayName, clearPendingScore]);

  return (
    <section className="card narrow center">
      <h1>Salvar pontuação</h1>

      <p className={error ? 'error' : 'ok'}>
        {msg}
      </p>

      <div className="actions">
        <Link className="btn" to="/ranking">
          Ver ranking
        </Link>

        <Link className="btn ghost" to="/conquistas">
          Ver conquistas
        </Link>

        <Link className="btn ghost" to="/jogar">
          Jogar
        </Link>
      </div>
    </section>
  );
}