import React from "react";
import { Link } from "react-router-dom";
import { Container } from 'react-bootstrap';

import Navbar from "../../components/Layout/Navbar";
import Footer from "../../components/Layout/Footer";

import VolunteerRoles from "../../components/Volunteer/VolunteerRoles";
import VolunteerTimeline from "../../components/Volunteer/VolunteerTimeline";
import VolunteerForm from "../../components/Volunteer/VolunteerForm";
import FAQItem from "../../components/Volunteer/FAQItem";

import '../../styles/global.css';

const Volunteer = () => {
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
            <h1 className="display-5 fw-bold mt-2">Seja um Voluntário</h1>
            <p className="text-muted mx-auto mb-0" style={{ maxWidth: '600px' }}>
            Você pode ser a voz, o carinho e o recomeço na vida de centenas de animais resgatados das ruas.
            </p>
          </Container>
        </header>

        {/* Conteúdo Central Grid */}
        <div className="container py-5" style={{ maxWidth: "1140px" }}>

          {/* Seção 1: Papéis */}
          <VolunteerRoles />

          {/* Seção 2: Linha do Tempo */}
          <VolunteerTimeline />

          {/* Seção 3: Form e FAQ lado a lado */}
          <div className="row g-4">

            {/* Coluna do Formulário */}
            <div className="col-12 col-lg-7">
              <div className="card p-4 border shadow-sm rounded-4 bg-white">
                <h2 className="fw-bold h4 text-dark mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Formulário de Inscrição
                </h2>
                <p className="text-muted small mb-4">
                  Campos marcados com <span className="text-danger">*</span> são obrigatórios.
                </p>
                <VolunteerForm />
              </div>
            </div>

            {/* Coluna do FAQ */}
            <div className="col-12 col-lg-5">
              <div className="d-flex align-items-center gap-2 mb-4">
                <i className="fas fa-circle-question text-warning fs-5"></i>
                <h2 className="fw-bold h4 text-dark mb-0" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Dúvidas Frequentes
                </h2>
              </div>

              <FAQItem
                question="Preciso ter experiência prévia com animais?"
                answer="Não é necessário! O mais importante é o amor e o respeito pelos animais. Fornecemos um treinamento e integração antes que você inicie suas tarefas."
              />
              <FAQItem
                question="Existe idade mínima para ser voluntário?"
                answer="Sim, para ações diretas a idade mínima é de 18 anos. Menores a partir de 16 anos podem ajudar na organização acompanhados por um responsável legal."
              />
              <FAQItem
                question="Como funciona o Lar Temporário?"
                answer="A ONG fornece a ração, medicamentos e cobre 100% dos custos veterinários. Você fornece apenas a estadia, espaço seguro e muito carinho."
              />
              <FAQItem
                question="Qual é o tempo mínimo de dedicação exigido?"
                answer="Você define a sua disponibilidade! Há voluntários que dedicam 2 horas por semana e outros apoiam diariamente online nas redes."
              />
              <FAQItem
                question="Posso voluntariar aos finais de semana?"
                answer="Com certeza! A maioria das nossas feiras de adoção e mutirões de banho ocorrem aos sábados e domingos."
              />
            </div>

          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Volunteer;
