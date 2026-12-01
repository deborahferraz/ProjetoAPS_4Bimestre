import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SettingsPanel from '../components/SettingsPanel.jsx';
import './Settings.css';

const VALID_DIFFICULTIES = ['facil', 'normal', 'dificil'];

function getSavedDifficulty() {
  const saved = window.localStorage.getItem('lf-diff');
  return VALID_DIFFICULTIES.includes(saved) ? saved : 'normal';
}

export default function Settings() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState(getSavedDifficulty);

  const changeDifficulty = (nextDifficulty) => {
    if (!VALID_DIFFICULTIES.includes(nextDifficulty)) return;
    setDifficulty(nextDifficulty);
    window.localStorage.setItem('lf-diff', nextDifficulty);
  };

  const goHome = () => navigate('/');

  return (
    <main className="settings-page">
      <header className="settings-page-hero">
        <span className="settings-page-kicker">✿ Ajustes da aventura ✿</span>
        <h1>Configurações</h1>
        <p>Prepare a floresta do seu jeito antes de partir.</p>
      </header>

      <SettingsPanel
        open
        standalone
        difficulty={difficulty}
        onDifficultyChange={changeDifficulty}
        onClose={goHome}
      />

      <div className="settings-page-bottom">
        <Link to="/" className="settings-page-back">← Voltar ao início</Link>
      </div>
    </main>
  );
}