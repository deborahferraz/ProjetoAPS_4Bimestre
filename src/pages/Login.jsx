import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { loginSchema } from '../schemas/authSchemas.js';
import { useZodForm } from '../hooks/useZodForm.js';
import FormField from '../components/FormField.jsx';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';
  const { values, errors, handleChange, validate } = useZodForm(loginSchema, { email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = validate();
    if (!data) return;
    setSubmitting(true);
    setError('');
    try {
      await signIn(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Entrar</h1>
      <form onSubmit={onSubmit} noValidate>
        <FormField label="E-mail" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" />
        <FormField label="Senha" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="current-password" />
        {error && <p className="error">{error}</p>}
        <button className="btn full" disabled={submitting}>{submitting ? 'Entrando...' : 'Entrar'}</button>
      </form>
      <p>Não tem conta? <Link to="/cadastro" state={{ from }}>Cadastre-se</Link></p>
    </section>
  );
}
