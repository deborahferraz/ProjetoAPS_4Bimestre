import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="card narrow center">
      <h1>404</h1>
      <p>Essa trilha não existe na floresta.</p>
      <Link className="btn" to="/">Voltar ao menu</Link>
    </section>
  );
}
