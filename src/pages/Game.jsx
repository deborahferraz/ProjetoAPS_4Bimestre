import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Engine, { W, H } from '../game/Engine.js';
import { loadAssets } from '../game/assets.js';
import { useAuth } from '../context/AuthContext.jsx';
import Hud from '../components/Hud.jsx';
import GameOverPanel from '../components/GameOverPanel.jsx';

const INITIAL_HUD = { score: 0, lives: 3, level: 1, energy: 0, power: 1 };

function hasSeenTutorial(key) {
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function markTutorialAsSeen(key) {
  try {
    window.localStorage.setItem(key, 'true');
  } catch {
    // O tutorial continua funcionando mesmo quando o navegador bloqueia o storage.
  }
}

export default function Game() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const msgTimer = useRef(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const difficulty = params.get('d') ?? 'normal';
  // Visitantes e cada conta autenticada recebem o tutorial na primeira partida.
  const tutorialKey = user?.id ? `lf-tutorial-seen:user:${user.id}` : 'lf-tutorial-seen:guest';

  const [hud, setHud] = useState(INITIAL_HUD);
  const [paused, setPaused] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Aguarda a restauração da sessão para identificar corretamente visitante/usuário.
    if (authLoading) return undefined;

    let alive = true;
    loadAssets()
      .then((assets) => {
        if (!alive) return;
        const engine = new Engine(canvasRef.current, assets, {
          difficulty,
          onHud: setHud,
          onEvent: (type, data) => {
            if (type === 'pause') setPaused(data);
            if (type === 'end') setResult(data);
            if (type === 'message') {
              setMessage(data);
              clearTimeout(msgTimer.current);
              msgTimer.current = setTimeout(() => setMessage(''), 2000);
            }
          },
        });
        engineRef.current = engine;
        engine.start();

        if (!hasSeenTutorial(tutorialKey)) {
          engine.pause({ locked: true });
          setShowTutorial(true);
        } else {
          setShowTutorial(false);
        }

        setLoading(false);
      })
      .catch((e) => alive && setError(e.message));

    return () => {
      alive = false;
      clearTimeout(msgTimer.current);
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [difficulty, authLoading, tutorialKey]);

  const startAfterTutorial = () => {
    markTutorialAsSeen(tutorialKey);
    setShowTutorial(false);
    engineRef.current?.resume();
  };

  const restart = () => {
    setResult(null);
    setPaused(false);
    setShowTutorial(false);
    engineRef.current?.reset();
  };

  const returnToMenu = () => navigate('/');

  return (
    <section className="game-wrap">
      <Hud hud={hud} paused={paused} onPause={() => engineRef.current?.togglePause()} />
      <div className="stage">
        <canvas ref={canvasRef} width={W} height={H} className="game-canvas" />
        {loading && !error && <div className="overlay"><p>Carregando floresta...</p></div>}
        {error && <div className="overlay"><p className="error">{error}</p></div>}
        {message && <div className="toast">{message}</div>}

        {showTutorial && !loading && !error && (
          <div className="overlay tutorial-overlay" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
            <div className="tutorial-panel">
              <span className="eyebrow">Sua primeira aventura</span>
              <h2 id="tutorial-title">Como jogar</h2>
              <p className="tutorial-intro">
                Ajude a fada a proteger a floresta! Aqui estão os comandos para começar.
              </p>

              <div className="tutorial-controls">
                <div className="tutorial-control">
                  <strong>Movimentar</strong>
                  <kbd>↑ ↓ ← →</kbd>
                  <span>ou W A S D</span>
                </div>
                <div className="tutorial-control">
                  <strong>Atirar</strong>
                  <kbd>ESPAÇO</kbd>
                  <span>No celular, toque e arraste na área do jogo.</span>
                </div>
                <div className="tutorial-control">
                  <strong>Tiro alternativo</strong>
                  <kbd>SHIFT</kbd>
                  <span>Dispara em várias direções.</span>
                </div>
                <div className="tutorial-control">
                  <strong>Poder especial</strong>
                  <kbd>E</kbd>
                  <span>Use quando a energia estiver completa.</span>
                </div>
                <div className="tutorial-control tutorial-control-wide">
                  <strong>Pausar / continuar</strong>
                  <kbd>P</kbd> ou <kbd>ESC</kbd>
                  <span>Também é possível usar o botão de pausa na tela.</span>
                </div>
              </div>

              <button className="btn-leaf tutorial-start" onClick={startAfterTutorial}>
                ✨ Entendi, começar a jogar!
              </button>
            </div>
          </div>
        )}

        {paused && !result && !showTutorial && (
          <div className="overlay pause-overlay" role="dialog" aria-modal="true" aria-labelledby="pause-title">
            <div className="pause-panel">
              <span className="eyebrow">A floresta pode esperar</span>
              <h2 id="pause-title">Jogo pausado</h2>
              <p>
                Precisa cuidar de outra missão? Sem problema! Você pode continuar de onde parou,
                começar uma nova partida ou voltar para a tela inicial.
              </p>
              <div className="pause-actions">
                <button className="btn-leaf" onClick={() => engineRef.current?.togglePause()}>
                  ▶ Continuar
                </button>
                <button className="btn-pill" onClick={restart}>
                  ↻ Reiniciar jogo
                </button>
                <button className="btn-pill" onClick={returnToMenu}>
                  ⌂ Voltar à tela inicial
                </button>
              </div>
            </div>
          </div>
        )}

        {result && <GameOverPanel result={result} onRestart={restart} />}
      </div>
    </section>
  );
}
