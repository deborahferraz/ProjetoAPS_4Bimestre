import { Link, useNavigate } from 'react-router-dom';

export default function Menu() {
  const navigate = useNavigate();

  const startGame = () => {
    const difficulty = window.localStorage.getItem('lf-diff') ?? 'normal';
    navigate(`/jogar?d=${difficulty}`);
  };

  return (
    <section className="menu">
      <h1 className="title-ornate">
        <small>The</small>
        Last Fairy
      </h1>

      <button className="btn-leaf" onClick={startGame}>
        🦋 Jogar
      </button>

      <nav className="menu-links" aria-label="Menu principal">
        <Link className="link-pixel" to="/configuracoes">Configurações</Link>
        <Link className="link-pixel" to="/conquistas">Conquistas</Link>
        <Link className="link-pixel" to="/ranking">Ranking</Link>
      </nav>
    </section>
  );
}