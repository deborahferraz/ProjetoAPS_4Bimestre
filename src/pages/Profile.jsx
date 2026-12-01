import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchMyRecord } from '../services/scoreService.js';

export default function Profile() {
  const { user, displayName } = useAuth();
  const [record, setRecord] = useState(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyRecord(user.id).then(setRecord).catch((e) => setError(e.message));
  }, [user.id]);

  return (
    <section className="card narrow">
      <h1>👤 {displayName}</h1>
      <p>{user.email}</p>
      {error && <p className="error">{error}</p>}
      {record === undefined && !error && <p>Carregando recorde...</p>}
      {record === null && <p>Você ainda não salvou nenhuma pontuação.</p>}
      {record && (
        <ul className="stats">
          <li>Melhor pontuação: <strong>{record.best_score}</strong></li>
          <li>Nível: <strong>{record.best_level}</strong></li>
          <li>Data: {new Date(record.updated_at).toLocaleString('pt-BR')}</li>
        </ul>
      )}
      <Link className="btn" to="/jogar">Jogar</Link>
    </section>
  );
}
