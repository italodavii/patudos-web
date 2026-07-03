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

                {/* Links (Lado Direito) */}
                <div className="collapse navbar-collapse justify-content-end">
                    <ul className="navbar-nav align-items-center">
                        <li className="nav-item ms-lg-3">
                            <Link to="/admin" className="btn btn-warning fw-bold text-white px-4 shadow-sm">
                                <i className="fa-regular fa-user me-1"></i> Seção Admin
                            </Link>
                        </li>
                        <li className="nav-item ms-lg-3">
                            <Link to="/home" className="btn btn-outline-warning fw-bold px-4 shadow-sm">
                                <i className="fa-solid fa-right-from-bracket me-1"></i> Sair
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;