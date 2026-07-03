import React from 'react';
import './Footer.css'
import { Link } from 'react-router-dom';
import logo from '../../assets/branding/logo.jpg';

const Footer = () => {
  return (
    <footer className="py-5 border-top" style={{ backgroundColor: '#1a1a1a', color: 'white' }}>
      <div className="container">
        <div className="row g-4">
          
          {/* Branding */}
          <div className="col-lg-4 col-md-6">
            <img
              src={logo}
              alt="Patudos da Rua"
              className="mb-3" 
              style={{ width: '150px', borderRadius: 'var(--border-radius-lg)' }} 
            />
            <p className="small">
              Transformando a vida de animais de rua em Joinville através do amor e da adoção responsável.
            </p>
          </div>

          {/* Institucional */}
          <div className="col-lg-2 col-md-6">
            <h5 className="fw-bold mb-3">Institucional</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><a href="/sobre" className="text-decoration-none small">Sobre Nós</a></li>
              <li className="mb-2"><a href="/como-ajudar" className="text-decoration-none small">Como Ajudar</a></li>
              {/* O Admin pode ficar aqui por enquanto, como você comentou */}
              <li className="mb-2"><Link to="/admin" className="text-decoration-none small">Painel Admin</Link></li>
            </ul>
          </div>

          {/* Envolva-se */}
          <div className="col-lg-2 col-md-6">
            <h5 className="fw-bold mb-3">Envolva-se</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to={"/catalogo"} className="text-decoration-none small">Quero Adotar</Link></li>
              <li className="mb-2"><a href="/voluntario" className="text-decoration-none small">Ser Voluntário</a></li>
              <li className="mb-2"><a href="/doar" className="text-decoration-none small">Faça uma Doação</a></li>
              <li className="mb-2"><Link to="/denuncia" className="text-decoration-none small">Denúncias</Link></li>
            </ul>
          </div>

          {/* Redes Sociais e Contato */}
          <div className="col-lg-4 col-md-6">
            <h5 className="fw-bold mb-3">Conecte-se com a ONG</h5>
            <p className="small mb-3">Acompanhe nossos resgates e finais felizes diariamente:</p>
            
            <div className="d-flex gap-3 mb-4">
              <a href="https://www.instagram.com/patudosdarua/" target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm instagram">
                <i className="bi bi-instagram me-2"></i>Instagram
              </a>
              <a href="https://www.facebook.com/profile.php?id=100080446760196" target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm facebook">
                <i className="bi bi-facebook me-2"></i>Facebook
              </a>
            </div>

            <div className="small">
              <p className="mb-1"><i className="bi bi-envelope me-2"></i>contato@patudosdarua.com.br</p>
              <p className="mb-0"><i className="bi bi-geo-alt me-2"></i>Joinville, SC</p>
            </div>
          </div>

        </div>

        {/* Rodapé Inferior */}
        <div className="mt-5 pt-4 border-top">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start">
              <p className="small mb-0">
                &copy; 2026 Patudos da Rua. Desenvolvido por <strong>ItaloENG.org</strong>
              </p>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <Link to="/termos" className="text-decoration-none small">Privacidade e Termos de Uso</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;