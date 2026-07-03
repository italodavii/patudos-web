import React from "react";
import { Link } from "react-router-dom";
import { Container } from 'react-bootstrap';

import Navbar from "../../components/Layout/Navbar";
import Footer from "../../components/Layout/Footer";

import AjudaCard from "../../components/ComoAjudar/AjudaCard";
import FormasAjuda from "../../components/ComoAjudar/FormasAjuda";

const ComoAjudar = () => {
    return (
        <>
            <Navbar />
            <div className="min-vh-100 bg-light">

                {/* Header Minimalista */}
                <header className="py-5 bg-light border-bottom">
                    <Container className="text-center py-2 py-md-4">
                        <span className="text-primary fw-bold text-uppercase small">Institucional</span>
                        <h1 className="display-5 fw-bold mt-2">Como Ajudar</h1>
                        <p className="text-muted mx-auto mb-0" style={{ maxWidth: '600px' }}>
                            Existem várias formas de contribuir com nossa causa
                        </p>
                    </Container>
                </header>

                {/* Grid Principal do Conteúdo */}
                <div className="container py-5">

                    {/* Seção dos Cards Principais */}
                    <div className="row g-4 mb-5">

                        {/* Card 1: Doação Financeira */}
                        <AjudaCard
                            title="Doação Financeira"
                            description="Suas doações nos ajudam a cobrir custos veterinários, alimentação e medicamentos para os animais resgatados."
                            iconClass="fa-hand-holding-dollar"
                            iconBgClass="bg-primary opacity-75"
                            actionElement={
                                <button className="btn btn-warning w-100 py-2 fw-bold text-white d-flex align-items-center justify-content-center gap-2">
                                    Doar Agora
                                    <i className="fas fa-arrow-right"></i>
                                </button>
                            }
                        />

                        {/* Card 2: Doação de Itens */}
                        <AjudaCard
                            title="Doação de Itens"
                            description="Aceitamos ração, remédios, cobertores, brinquedos e outros itens essenciais para o cuidado dos pets."
                            iconClass="fa-box"
                            iconBgClass="bg-primary opacity-75"
                            actionElement={
                                <Link to="/doacao" className="btn btn-outline-secondary w-100 py-2 fw-semibold">
                                    Ver Lista de Necessidades
                                </Link>
                            }
                        />

                        {/* Card 3: Seja Voluntário */}
                        <AjudaCard
                            title="Seja Voluntário"
                            description="Dedique seu tempo ajudando em eventos, cuidando de animais ou oferecendo lar temporário."
                            iconClass="fa-heart"
                            iconBgClass="bg-primary opacity-75"
                            actionElement={
                                <Link to="/voluntario" className="btn btn-outline-secondary w-100 py-2 fw-semibold">
                                    Quero Ser Voluntário
                                </Link>
                            }
                        />

                    </div>

                    {/* Seção das Outras Formas de Ajudar */}
                    <div className="row justify-content-center">
                        <div className="col-12 col-lg-8">
                            <FormasAjuda />
                        </div>
                    </div>

                </div>
            </div>
            <Footer />
        </>
    );
};

export default ComoAjudar;
