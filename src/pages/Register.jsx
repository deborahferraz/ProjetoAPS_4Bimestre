import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { registerSchema } from '../schemas/authSchemas.js';
import { useZodForm } from '../hooks/useZodForm.js';
import FormField from '../components/FormField.jsx';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/';
  const { values, errors, handleChange, validate } = useZodForm(registerSchema, {
    displayName: '', email: '', password: '', confirm: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = validate();
    if (!data) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await signUp(data);
      if (res.session) navigate(from, { replace: true });
      else setInfo('Cadastro feito! Confirme seu e-mail e depois faça login.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Cadastrar</h1>
      {info ? (
        <p className="ok">{info} <Link to="/login" state={{ from }}>Ir para login</Link></p>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <FormField label="Nome no ranking" name="displayName" value={values.displayName} onChange={handleChange} error={errors.displayName} />
          <FormField label="E-mail" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" />
          <FormField label="Senha" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
          <FormField label="Confirmar senha" name="confirm" type="password" value={values.confirm} onChange={handleChange} error={errors.confirm} autoComplete="new-password" />
          {error && <p className="error">{error}</p>}
          <button className="btn full" disabled={submitting}>{submitting ? 'Cadastrando...' : 'Cadastrar'}</button>
        </form>
      )}
      <p>Já tem conta? <Link to="/login" state={{ from }}>Entrar</Link></p>
    </section>
  );
}
