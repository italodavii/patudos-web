import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/branding/logo-sf.png';


const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm py-3">
      <div className="container">
        {/* Logo (Lado Esquerdo) */}
        <Link className="navbar-brand d-flex align-items-center fw-bold" to="/home">
          <img src={logo} alt="Logo" width="40" className="me-2" />
          <div style={{ fontSize: '1.2rem', lineHeight: '1' }}>
            <span style={{ color: 'var(--primary-color)' }}>PATUDOS</span>
            <span style={{ color: 'var(--secondary-color)' }}> DA RUA</span>
          </div>
        </Link>

        {/* Botão Hamburger (mobile) */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Abrir menu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Links */}
        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav align-items-lg-center gap-1 py-3 py-lg-0">
            <li className="nav-item">
              <Link className="nav-link px-3" to="/catalogo">Conheça os Patudos</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link px-3" to="/denuncia">Denúncias</Link>
            </li>
            <li className="nav-item mt-2 mt-lg-0 ms-lg-3">
              <a
                href="https://wa.me/47989134439"
                className="btn fw-bold text-white px-4 shadow-sm"
                style={{ backgroundColor: 'var(--primary-color)', borderRadius: 'var(--border-radius-pill)' }}
              >
                Contato <i className="bi bi-telephone-fill ms-1"></i>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;