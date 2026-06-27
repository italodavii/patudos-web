import React from 'react';
import { Container } from 'react-bootstrap';

const AdminFooter = () => {
    return (
        <footer className="py-3 mt-auto border-top bg-white">
            <Container fluid className="px-4">
                <div className="d-flex align-items-center justify-content-between small">
                    {/* Copyright e Branding */}
                    <div className="text-muted">
                        &copy; 2026 <strong>Patudos Admin</strong> — Gestão Institucional
                    </div>

                    {/* Status e Infos Técnicas */}
                    <div className="d-flex align-items-center gap-4">
                        <div className="d-none d-sm-inline-block">
                            <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill">
                                <i className="bi bi-hdd-network me-1"></i> Oracle Cloud Connected
                            </span>
                        </div>
                        
                        <div className="text-muted">
                            v0.0.1-dev
                        </div>

                        <div className="d-flex gap-3">
                            <a href="/ajuda" className="text-decoration-none text-muted">
                                <i className="bi bi-question-circle me-1"></i> Suporte
                            </a>
                        </div>
                    </div>
                </div>
            </Container>
        </footer>
    );
};

export default AdminFooter;