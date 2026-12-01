import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Menu from './pages/Menu.jsx';
import Settings from './pages/Settings.jsx';
import Game from './pages/Game.jsx';
import Ranking from './pages/Ranking.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Logout from './pages/Logout.jsx';
import Profile from './pages/Profile.jsx';
import SaveScore from './pages/SaveScore.jsx';
import Achievements from './pages/Achievements.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Menu />} />
        <Route path="/configuracoes" element={<Settings />} />
        <Route path="/jogar" element={<Game />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/conquistas" element={<Achievements />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/sair" element={<Logout />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/perfil" element={<Profile />} />
          <Route path="/salvar" element={<SaveScore />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}




