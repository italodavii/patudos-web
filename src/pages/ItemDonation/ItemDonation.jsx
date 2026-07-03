import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Container } from 'react-bootstrap';

import CollectionPointCard from "../../components/ItemDonation/CollectionPointCard";
import PickupForm from "../../components/ItemDonation/PickupForm";
import Navbar from "../../components/Layout/Navbar";
import Footer from "../../components/Layout/Footer";

const ItemDonation = () => {
    const [activeTab, setActiveTab] = useState("food");

    const tabs = [
        { id: "food", label: "Alimentos" },
        { id: "meds", label: "Saúde e Vet" },
        { id: "hygiene", label: "Higiene e Limpeza" },
        { id: "acc", label: "Acessórios e Conforto" },
    ];

    const needsList = {
        food: [
            { item: "Ração seca para cães adultos", urgency: "Alta", pct: 40 },
            { item: "Ração seca para gatos adultos", urgency: "Crítica", pct: 15 },
            { item: "Ração seca para filhotes (cão e gatinhos)", urgency: "Crítica", pct: 10 },
            { item: "Sachês e latas de ração úmida", urgency: "Média", pct: 60 },
            { item: "Fórmulas substitutas de leite materno (Pet Milk)", urgency: "Alta", pct: 30 },
        ],
        meds: [
            { item: "Vermífugos para cães e gatos", urgency: "Alta", pct: 35 },
            { item: "Antipulgas e anticarrapatos (pipetas ou comprimidos)", urgency: "Crítica", pct: 12 },
            { item: "Seringas descartáveis (1ml, 3ml e 5ml)", urgency: "Média", pct: 70 },
            { item: "Gaze esterilizada, esparadrapo e faixas", urgency: "Média", pct: 65 },
            { item: "Antisséptico spray (clorexidina ou similar)", urgency: "Alta", pct: 45 },
        ],
        hygiene: [
            { item: "Tapetes higiênicos para cães", urgency: "Crítica", pct: 8 },
            { item: "Areia higiênica para gatos", urgency: "Alta", pct: 28 },
            { item: "Desinfetante de uso veterinário (Herbalvet, etc.)", urgency: "Alta", pct: 32 },
            { item: "Detergente, água sanitária e sabão em pó", urgency: "Média", pct: 55 },
            { item: "Shampoo e sabonete antipulgas/neutro", urgency: "Média", pct: 60 },
        ],
        acc: [
            { item: "Caminhas e colchonetes (tamanhos P, M e G)", urgency: "Alta", pct: 25 },
            { item: "Cobertores e toalhas limpas", urgency: "Crítica", pct: 18 },
            { item: "Coleiras, guias e peitorais", urgency: "Média", pct: 50 },
            { item: "Caixas de transporte (tamanhos 1 a 4)", urgency: "Alta", pct: 30 },
            { item: "Comedouros e bebedouros de inox/plástico", urgency: "Baixa", pct: 85 },
        ],
    };

    const getUrgencyBadge = (urgency) => {
        switch (urgency) {
            case "Crítica":
                return <span className="badge bg-danger-subtle text-danger border border-danger-subtle d-inline-flex align-items-center gap-1 px-2 py-1"><i className="fas fa-triangle-exclamation"></i> Crítico</span>;
            case "Alta":
                return <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle d-inline-flex align-items-center gap-1 px-2 py-1"><i className="fas fa-circle-exclamation"></i> Alto</span>;
            case "Média":
                return <span className="badge bg-primary-subtle text-primary border border-primary-subtle d-inline-flex align-items-center gap-1 px-2 py-1">Médio</span>;
            default:
                return <span className="badge bg-success-subtle text-success border border-success-subtle d-inline-flex align-items-center gap-1 px-2 py-1">Estável</span>;
        }
    };

    const getProgressColor = (urgency) => {
        switch (urgency) {
            case "Crítica": return "bg-danger";
            case "Alta": return "bg-warning";
            case "Média": return "bg-primary";
            default: return "bg-success";
        }
    };

    return (
        <>
            <Navbar />

            <div className="min-vh-100 bg-light">
                <div className="container py-3 d-flex align-items-center justify-content-between">
                    <Link
                        to="/como-ajudar"
                        className="d-flex align-items-center gap-2 text-decoration-none text-dark"
                    >
                        <i className="fas fa-arrow-left"></i>
                        <span className="text-warning fw-bold text-uppercase small">Voltar</span>
                    </Link>
                </div>

                {/* Header Minimalista */}
                <header className="bg-light border-bottom">
                    <Container className="text-center py-2 py-md-4">
                        <span className="text-primary fw-bold text-uppercase small">Envolva-se</span>
                        <h1 className="display-5 fw-bold mt-2">Doação de Itens</h1>
                        <p className="text-muted mx-auto mb-0" style={{ maxWidth: '600px' }}>
                            Confira a lista de necessidades dos nossos abrigos e saiba onde entregar as doações de insumos que garantem o bem-estar diário dos pets.
                        </p>
                    </Container>
                </header>

                {/* Main Container Layout */}
                <div className="container py-5" style={{ maxWidth: "1140px" }}>

                    {/* Painel Interativo de Estoques */}
                    <div className="card p-4 p-md-5 border shadow-sm rounded-4 bg-white mb-5">
                        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4 pb-3 border-bottom">
                            <div>
                                <h2 className="fw-bold h4 text-dark mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                                    Lista de Necessidades
                                </h2>
                                <p className="text-muted small mb-0" style={{ fontFamily: "'Inter', sans-serif" }}>
                                    Filtre pelas abas para ver os itens de que mais precisamos no momento.
                                </p>
                            </div>
                            {/* Tabs Selector */}
                            <div className="d-flex flex-wrap gap-2">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`btn btn-sm px-3 py-2 fw-semibold border-0 rounded-3 ${activeTab === tab.id ? "btn-primary shadow-sm" : "btn-light text-secondary"
                                            }`}
                                        style={{ fontFamily: "'Inter', sans-serif" }}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Listagem dos Itens do Estoque */}
                        <div className="d-flex flex-column gap-3">
                            {needsList[activeTab].map((item, idx) => (
                                <div key={idx} className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 rounded-3 border bg-light-subtle">
                                    <div className="flex-grow-1">
                                        <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                                            <span className="fw-semibold text-dark" style={{ fontFamily: "'Poppins', sans-serif" }}>{item.item}</span>
                                            {getUrgencyBadge(item.urgency)}
                                        </div>
                                        {/* Progress Bar */}
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="progress w-100" style={{ height: "10px", maxWidth: "400px" }}>
                                                <div
                                                    className={`progress-bar rounded-pill ${getProgressColor(item.urgency)}`}
                                                    role="progressbar"
                                                    style={{ width: `${item.pct}%` }}
                                                    aria-valuenow={item.pct}
                                                    aria-valuemin="0"
                                                    aria-valuemax="100"
                                                />
                                            </div>
                                            <span className="text-muted small fw-semibold text-nowrap" style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px" }}>
                                                {item.pct}% em estoque
                                            </span>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center gap-1 text-muted small align-self-start align-self-sm-center">
                                        <i className="fas fa-bag-shopping"></i>
                                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px" }}>Comum receber</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bloco dos Postos de Coleta */}
                    <div className="mb-5">
                        <h2 className="fw-bold h3 text-dark text-center mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                            Onde entregar suas doações?
                        </h2>
                        <p className="text-muted small text-center mb-4 mx-auto" style={{ fontFamily: "'Inter', sans-serif", maxWidth: "450px" }}>
                            Você pode deixar suas doações diretamente em um de nossos postos parceiros de coleta.
                        </p>

                        <div className="row g-4">
                            <CollectionPointCard
                                name="Clínica Vet Patas e Pelos (Parceiro)"
                                address="Av. Brasil, 1250 - Jardim América, São Paulo - SP"
                                hours="Segunda a Sábado, das 08:00 às 20:00"
                                phone="(11) 98765-4321"
                            />
                            <CollectionPointCard
                                name="Petshop Amigo Fiel"
                                address="Rua das Palmeiras, 450 - Centro, São Paulo - SP"
                                hours="Segunda a Sexta das 09:00 às 18:00, Sábado das 09:00 às 13:00"
                                phone="(11) 97654-3210"
                            />
                            <CollectionPointCard
                                name="Sede Administrativa ONG Patudos"
                                address="Rua dos Pinheiros, 890 - Pinheiros, São Paulo - SP"
                                hours="Apenas aos Sábados, das 10:00 às 16:00 (dia de triagem)"
                                phone="(11) 96543-2109"
                            />
                        </div>
                    </div>

                    {/* Seção do Formulário de Coleta */}
                    <div className="row justify-content-center">
                        <div className="col-12 col-lg-8">
                            <div className="card p-4 p-md-5 border shadow-sm rounded-4 bg-white">
                                <PickupForm />
                            </div>
                        </div>
                    </div>

                </div>
            </div>
            <Footer />
        </>
    );
};

export default ItemDonation;