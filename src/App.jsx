import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from './utils/scrollToTop.js';
import Home from './pages/Home/Index.jsx';
import Catalogo from './pages/Catalogo/Catalogo.jsx';
import Denuncia from './pages/Denuncia/Denuncia.jsx';
import Termos from './components/Termos/Termos.jsx';
import Admin from './pages/Admin/AdminHome.jsx';
import PostPet from './pages/Admin/PostPet.jsx';
import PostEvento from './pages/Admin/PostEvento.jsx';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/denuncia" element={<Denuncia />} />
        <Route path="/termos" element={<Termos />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/post-pet" element={<PostPet />} />
        <Route path="/admin/edit-pet/:id" element={<PostPet />} />
        <Route path="/admin/post-evento" element={<PostEvento />} />
        <Route path="/admin/edit-evento/:id" element={<PostEvento />} />

        {/* Rota para erro 404 - opcional mas recomendado para QA */}
        <Route path="*" element={<div className="text-center py-5">Página não encontrada</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;