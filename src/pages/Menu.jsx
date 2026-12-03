import { Link, useNavigate } from 'react-router-dom';

export default function Menu() {
  const navigate = useNavigate();

  const startGame = () => {
    const difficulty = window.localStorage.getItem('lf-diff') ?? 'normal';
    navigate(`/jogar?d=${difficulty}`);
  };

  return (
    <section className="menu">
      <h1 className="title-ornate" aria-label="The Last Fairy">
        <img
          className="title-orn title-orn-top"
          src="/assets/ornamento-topo.png"
          alt=""
          aria-hidden="true"
        />
        <span className="title-the" aria-hidden="true">The</span>
        <span className="title-main" aria-hidden="true">Last Fairy</span>
        <img
          className="title-orn title-orn-base"
          src="/assets/ornamento-base.png"
          alt=""
          aria-hidden="true"
        />
      </h1>

      <div className="menu-actions">
        <img
          className="menu-fairy"
          src="/assets/fada-menu.png"
          alt=""
          aria-hidden="true"
        />

        <button className="btn-leaf" onClick={startGame}>
          🦋 Jogar
        </button>

        <nav className="menu-links" aria-label="Menu principal">
          <Link className="link-pixel" to="/configuracoes">Configurações</Link>
          <Link className="link-pixel" to="/conquistas">Conquistas</Link>
          <Link className="link-pixel" to="/ranking">Ranking</Link>
        </nav>
      </div>
    </section>
  );
}