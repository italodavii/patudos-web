import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0); // Força a tela a subir para o topo
  }, [location.pathname]);

  return null; // Ele não renderiza nada visualmente, só executa a função
}

export default ScrollToTop;
