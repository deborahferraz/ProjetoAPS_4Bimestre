import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Logout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    signOut().catch(() => {}).finally(() => navigate('/', { replace: true }));
  }, [signOut, navigate]);
  return <p className="center">Saindo...</p>;
}
