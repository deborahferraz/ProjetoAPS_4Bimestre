import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabaseClient.js';

function applySavedAppearance() {
  const savedTheme = window.localStorage.getItem('lf-theme');
  const theme = savedTheme === 'light' ? 'light' : 'dark';
  const savedBrightness = Number(window.localStorage.getItem('lf-brightness') ?? 100);
  const brightness = Number.isFinite(savedBrightness)
    ? Math.max(60, Math.min(130, savedBrightness))
    : 100;
  const themeFactor = theme === 'light' ? 1.12 : 0.88;
  const effectiveBrightness = Math.max(0.5, Math.min(1.5, (brightness / 100) * themeFactor));

  document.documentElement.dataset.lfTheme = theme;
  document.documentElement.style.setProperty('--lf-scene-brightness', String(effectiveBrightness));
}

export default function Layout() {
  const { user, displayName } = useAuth();
  const { pathname } = useLocation();
  const isMenu = pathname === '/';
  const isGame = pathname === '/jogar';

  useEffect(() => {
    applySavedAppearance();
  }, []);

  return (
    <div className="app">
      <header className={`topbar ${isMenu ? 'topbar-clear' : ''}`}>
        <NavLink to="/" className="brand">🧚 The Last Fairy</NavLink>
        <nav>
          <NavLink to="/jogar">Jogar</NavLink>
          <NavLink to="/ranking">Ranking</NavLink>
          {user ? (
            <>
              <NavLink to="/perfil">{displayName}</NavLink>
              <NavLink to="/sair">Sair</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <NavLink to="/cadastro">Cadastrar</NavLink>
            </>
          )}
        </nav>
      </header>
      {!supabase && !isGame && (
        <div className="alert">Supabase não configurado. Ranking e login estão desativados.</div>
      )}
      <main className={`content ${isGame ? 'content-game' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}




