









import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchRanking } from '../services/scoreService.js';
import { supabase } from '../lib/supabaseClient.js';
import './Ranking.css';

function formatDate(value) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getInitials(name) {
  const words = String(name || 'Jogador').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'J';
  return words.length === 1
    ? words[0].slice(0, 2).toUpperCase()
    : `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function getPositionLabel(position) {
  if (position === 0) return '🥇';
  if (position === 1) return '🥈';
  if (position === 2) return '🥉';
  return `${position + 1}º`;
}

export default function Ranking() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      setError('Não foi possível conectar ao ranking. Confira a configuração do Supabase.');
      return;
    }

    fetchRanking()
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch((e) => setError(e?.message || 'Não foi possível carregar o ranking.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="ranking-page">
      <header className="ranking-hero">
        <div className="ranking-hero-copy">
          <span className="ranking-kicker">✿ Guardiões da floresta ✿</span>
          <h1>
            <span className="ranking-trophy" aria-hidden="true">🏆</span>
            Hall da Fama
          </h1>
          <p>As maiores conquistas de The Last Fairy</p>
        </div>

        <div className="ranking-hero-mark" aria-label="The Last Fairy">
          <span aria-hidden="true">🌿</span>
          <strong>THE LAST FAIRY</strong>
          <small>Ranking de recordes</small>
        </div>
      </header>

      <section className="ranking-panel" aria-labelledby="ranking-section-title">
        <div className="ranking-panel-heading">
          <div>
            <h2 id="ranking-section-title">Melhores jogadores</h2>
            <p>Quem conseguiu a maior pontuação?</p>
          </div>
          <span className="ranking-live-label">
            <span aria-hidden="true" /> Ranking geral
          </span>
        </div>

        {loading && (
          <div className="ranking-message" role="status">
            <span className="ranking-message-icon" aria-hidden="true">✨</span>
            <strong>Consultando os guardiões...</strong>
            <p>Carregando as melhores pontuações.</p>
          </div>
        )}

        {!loading && error && (
          <div className="ranking-message ranking-message-error" role="alert">
            <span className="ranking-message-icon" aria-hidden="true">🍂</span>
            <strong>Não foi possível carregar o ranking</strong>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && rows.length === 0 && (
          <div className="ranking-message" role="status">
            <span className="ranking-message-icon" aria-hidden="true">🌱</span>
            <strong>O ranking ainda está vazio</strong>
            <p>Seja o primeiro guardião a registrar uma pontuação!</p>
            <Link to="/jogar" className="ranking-play-link">Começar a jogar</Link>
          </div>
        )}

        {!loading && !error && rows.length > 0 && (
          <>
            <div className="ranking-table-wrap">
              <table className="ranking-table">
                <thead>
                  <tr>
                    <th className="ranking-col-position" scope="col">Posição</th>
                    <th scope="col">Jogador</th>
                    <th className="ranking-col-score" scope="col">Pontuação</th>
                    <th className="ranking-col-level" scope="col">Nível</th>
                    <th className="ranking-col-date" scope="col">Data do recorde</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr
                      key={`${row.display_name || 'jogador'}-${index}`}
                      className={index === 0 ? 'ranking-first-row' : ''}
                    >
                      <td className="ranking-position-cell">
                        <span className={`ranking-position ranking-position-${index + 1}`}>
                          {getPositionLabel(index)}
                        </span>
                      </td>
                      <td>
                        <div className="ranking-player">
                          <span className="ranking-avatar" aria-hidden="true">
                            {getInitials(row.display_name)}
                          </span>
                          <strong>{row.display_name || 'Jogador'}</strong>
                          {index === 0 && <span className="ranking-champion-tag">Líder</span>}
                        </div>
                      </td>
                      <td className="ranking-score-cell">
                        <strong>{Number(row.best_score || 0).toLocaleString('pt-BR')}</strong>
                        <span>pts</span>
                      </td>
                      <td>
                        <span className="ranking-level">Nível {row.best_level ?? '—'}</span>
                      </td>
                      <td className="ranking-date-cell">{formatDate(row.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="ranking-footer">
              <span aria-hidden="true">🌼</span>
              {rows.length === 1
                ? '1 guardião no ranking'
                : `${rows.length} guardiões no ranking`}
              <span className="ranking-footer-note">Continue jogando para subir de posição!</span>
            </footer>
          </>
        )}
      </section>

      <div className="ranking-bottom-actions">
        <Link to="/" className="ranking-back-link">← Voltar ao início</Link>
      </div>
    </main>
  );
}
