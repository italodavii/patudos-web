import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from './utils/scrollToTop.js';
import { AuthProvider, RequireAuth, RequireAdmin } from './context/AuthContext.jsx';
import Home from './pages/Home/Index.jsx';
import Catalogo from './pages/Catalogo/Catalogo.jsx';
import Denuncia from './pages/Denuncia/Denuncia.jsx';
import Termos from './components/Termos/Termos.jsx';
import Perfil from './pages/Perfil/Perfil.jsx';
import QueroAdotar from './pages/Adocao/QueroAdotar.jsx';
import Admin from './pages/Admin/AdminHome.jsx';
import Intencoes from './pages/Admin/Intencoes.jsx';
import PostPet from './pages/Admin/PostPet.jsx';
import PostEvento from './pages/Admin/PostEvento.jsx';
import Sobre from './pages/Sobre/SobreNos.jsx';
import Volunteer from './pages/Volunteer/Volunteer.jsx';
import ComoAjudar from './pages/ComoAjudar/ComoAjudar.jsx';
import ItemDonation from './pages/ItemDonation/ItemDonation.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/denuncia" element={<Denuncia />} />
          <Route path="/termos" element={<Termos />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/voluntario" element={<Volunteer />} />
          <Route path="/como-ajudar" element={<ComoAjudar />} />
          <Route path="/doacao" element={<ItemDonation />} />

          {/* Adotante logado */}
          <Route path="/perfil" element={<RequireAuth><Perfil /></RequireAuth>} />
          <Route path="/quero-adotar/:id" element={<RequireAuth><QueroAdotar /></RequireAuth>} />

          {/* Painel — exclusivo ADMIN */}
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="/admin/intencoes" element={<RequireAdmin><Intencoes /></RequireAdmin>} />
          <Route path="/admin/post-pet" element={<RequireAdmin><PostPet /></RequireAdmin>} />
          <Route path="/admin/edit-pet/:id" element={<RequireAdmin><PostPet /></RequireAdmin>} />
          <Route path="/admin/post-evento" element={<RequireAdmin><PostEvento /></RequireAdmin>} />
          <Route path="/admin/edit-evento/:id" element={<RequireAdmin><PostEvento /></RequireAdmin>} />

          {/* Rota para erro 404 - opcional mas recomendado para QA */}
          <Route path="*" element={<div className="text-center py-5">Página não encontrada</div>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
