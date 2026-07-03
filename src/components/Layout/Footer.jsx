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
              <li className="mb-2"><Link to="/sobre" className="text-decoration-none small">Sobre Nós</Link></li>
              <li className="mb-2"><Link to="/como-ajudar" className="text-decoration-none small">Como Ajudar</Link></li>
              <li className="mb-2"><Link to="/denuncia" className="text-decoration-none small">Denúncias</Link></li>
            </ul>
          </div>

          {/* Envolva-se */}
          <div className="col-lg-2 col-md-6">
            <h5 className="fw-bold mb-3">Envolva-se</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/catalogo" className="text-decoration-none small">Quero Adotar</Link></li>
              <li className="mb-2"><Link to="/voluntario" className="text-decoration-none small">Ser Voluntário</Link></li>
              <li className="mb-2"><Link to="/doacao" className="text-decoration-none small">Faça uma Doação</Link></li>
            </ul>
          </div>

          {/* Redes Sociais e Contato */}
          <div className="col-lg-4 col-md-6">
            <h5 className="fw-bold mb-3">Conecte-se com a ONG</h5>
            <p className="small mb-3">Acompanhe nossos resgates e finais felizes diariamente:</p>
            
            <div className="d-flex gap-2 flex-wrap mb-4">
              <a href="https://www.instagram.com/patudosdarua/" target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm instagram">
                <i className="bi bi-instagram me-2"></i>Instagram
              </a>
              <a href="https://www.facebook.com/profile.php?id=100080446760196" target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm facebook">
                <i className="bi bi-facebook me-2"></i>Facebook
              </a>
            </div>

            <div className="small d-flex flex-column">
              {/* WhatsApp */}
              <a href={`https://wa.me/${import.meta.env.VITE_CONTACT_PHONE_URL}`} className="mb-1 text-light text-decoration-none"><i className="bi bi-whatsapp me-2 text-warning"></i>{import.meta.env.VITE_CONTACT_PHONE_DISPLAY}</a>
              
              {/* E-mail */}
              <a href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL}`} rel="noreferrer" target="_blank" className="mb-1 text-light text-decoration-none"><i className="bi bi-envelope me-2 text-warning"></i>{import.meta.env.VITE_CONTACT_EMAIL}</a>
              
              {/* Cidade */}
              <a className="mb-0 text-light text-decoration-none"><i className="bi bi-geo-alt me-2 text-warning"></i>{import.meta.env.VITE_CONTACT_CITY}</a>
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