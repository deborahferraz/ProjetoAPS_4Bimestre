import { useEffect, useState } from 'react';
import './SettingsPanel.css';

const DIFFICULTIES = [
  {
    value: 'facil',
    label: 'Fácil',
    description: 'Uma aventura mais tranquila.',
    icon: '🌱',
  },
  {
    value: 'normal',
    label: 'Normal',
    description: 'O desafio equilibrado da floresta.',
    icon: '🌿',
  },
  {
    value: 'dificil',
    label: 'Difícil',
    description: 'Para fadas que buscam um grande desafio.',
    icon: '🔥',
  },
];

function readNumber(key, fallback) {
  const value = Number(window.localStorage.getItem(key));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export default function SettingsPanel({ open, onClose, difficulty, onDifficultyChange, standalone = false }) {
  const [theme, setTheme] = useState(() => window.localStorage.getItem('lf-theme') ?? 'dark');
  const [brightness, setBrightness] = useState(() => readNumber('lf-brightness', 100));

  // As preferências são aplicadas mesmo quando o painel está fechado.
  // Assim, a aparência escolhida continua ativa ao navegar pelas páginas.
  useEffect(() => {
    window.localStorage.setItem('lf-theme', theme);
    window.localStorage.setItem('lf-brightness', String(brightness));

    document.documentElement.dataset.lfTheme = theme;
    const themeFactor = theme === 'light' ? 1.12 : 0.88;
    const effectiveBrightness = Math.max(0.5, Math.min(1.5, (brightness / 100) * themeFactor));
    document.documentElement.style.setProperty('--lf-scene-brightness', String(effectiveBrightness));
  }, [theme, brightness]);

  const resetSettings = () => {
    setTheme('dark');
    setBrightness(100);
    onDifficultyChange('normal');
  };

  if (!open) return null;

  return (
    <section className={`settings-panel${standalone ? ' settings-panel-standalone' : ''}`} id="settings-options" aria-label="Opções do jogo">
      {!standalone && <header className="settings-panel-header">
        <div>
          <span className="settings-eyebrow">✿ AJUSTES DA AVENTURA ✿</span>
          <h2 id="settings-title">Configurações</h2>
          <p>Prepare a floresta do seu jeito antes de partir.</p>
        </div>
        <button className="settings-close" type="button" onClick={onClose} aria-label="Fechar configurações">
          ×
        </button>
      </header>}

      <div className="settings-grid">
        <section className="setting-card setting-card-difficulty" aria-labelledby="difficulty-title">
          <div className="setting-card-heading">
            <span className="setting-icon" aria-hidden="true">⚔️</span>
            <div>
              <h3 id="difficulty-title">Dificuldade</h3>
              <p>Escolha o desafio da sua aventura.</p>
            </div>
          </div>

          <div className="setting-choice-list" role="group" aria-label="Selecionar dificuldade">
            {DIFFICULTIES.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`setting-choice ${difficulty === item.value ? 'selected' : ''}`}
                onClick={() => onDifficultyChange(item.value)}
                aria-pressed={difficulty === item.value}
              >
                <span className="setting-choice-icon" aria-hidden="true">{item.icon}</span>
                <span className="setting-choice-copy">
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </span>
                <span className="setting-choice-check" aria-hidden="true">
                  {difficulty === item.value ? '✓' : ''}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="setting-card" aria-labelledby="theme-title">
          <div className="setting-card-heading">
            <span className="setting-icon" aria-hidden="true">☼</span>
            <div>
              <h3 id="theme-title">Aparência</h3>
              <p>Escolha a iluminação da floresta.</p>
            </div>
          </div>

          <div className="theme-options" role="group" aria-label="Tema da floresta">
            <button
              type="button"
              className={`theme-option theme-night ${theme === 'dark' ? 'selected' : ''}`}
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
            >
              <span className="theme-option-art" aria-hidden="true">🌙</span>
              <strong>Noite</strong>
              <small>Floresta aconchegante</small>
            </button>
            <button
              type="button"
              className={`theme-option theme-day ${theme === 'light' ? 'selected' : ''}`}
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
            >
              <span className="theme-option-art" aria-hidden="true">☀️</span>
              <strong>Clareira</strong>
              <small>Floresta iluminada</small>
            </button>
          </div>

          <div className="brightness-setting">
            <div className="brightness-label-row">
              <label htmlFor="forest-brightness">Brilho do cenário</label>
              <output htmlFor="forest-brightness">{brightness}%</output>
            </div>
            <input
              id="forest-brightness"
              type="range"
              min="60"
              max="130"
              step="5"
              value={brightness}
              onChange={(event) => setBrightness(Number(event.target.value))}
            />
            <div className="brightness-scale"><span>Mais escuro</span><span>Mais claro</span></div>
          </div>
        </section>

        <section className="setting-card setting-controls-card" aria-labelledby="controls-title">
          <div className="setting-card-heading">
            <span className="setting-icon" aria-hidden="true">⌨</span>
            <div>
              <h3 id="controls-title">Controles do jogo</h3>
              <p>Uma ajudinha para lembrar os comandos.</p>
            </div>
          </div>

          <div className="settings-controls-grid">
            <div className="settings-control-item">
              <span>Movimentar</span>
              <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><small>ou setas / toque</small></div>
            </div>
            <div className="settings-control-item">
              <span>Atirar</span>
              <div><kbd>ESPAÇO</kbd></div>
            </div>
            <div className="settings-control-item">
              <span>Tiro alternativo</span>
              <div><kbd>SHIFT</kbd></div>
            </div>
            <div className="settings-control-item">
              <span>Habilidade especial</span>
              <div><kbd>E</kbd></div>
            </div>
            <div className="settings-control-item">
              <span>Pausar</span>
              <div><kbd>P</kbd><kbd>ESC</kbd></div>
            </div>
          </div>
        </section>

        <section className="setting-audio-note" aria-label="Informação sobre áudio">
          <span className="setting-audio-icon" aria-hidden="true">🔈</span>
          <div>
            <strong>Som e música</strong>
            <p>O jogo ainda não possui áudio integrado. Essa opção poderá ser ativada quando os efeitos sonoros forem adicionados.</p>
          </div>
          <span className="coming-soon">EM BREVE</span>
        </section>
      </div>

      <footer className="settings-panel-footer">
        <button className="settings-reset" type="button" onClick={resetSettings}>↺ Restaurar padrão</button>
        <button className="btn-leaf settings-done" type="button" onClick={onClose}>{standalone ? 'Concluir' : 'Salvar e fechar'}</button>
      </footer>
    </section>
  );
}




