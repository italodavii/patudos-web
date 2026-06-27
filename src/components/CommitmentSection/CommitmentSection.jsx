import React from "react";
import './CommitmentSection.css'

const CommitmentSection = () => {

    return (
        <section className="py-5" style={{ backgroundColor: 'var(--bg-color-ligth)' }}>
            <div className="container py-4">
            
                {/* Cabeçalho da Seção */}
                <div className="text-center mb-5">
                    <h2 className="fw-bold mb-3" style={{ color: 'var(--primary-color)' }}>
                    Nosso Compromisso: Adoção com Responsabilidade
                    </h2>
                    <p className="mx-auto" style={{ maxWidth: '600px' }}>
                    Garantimos que cada pet chegue à sua nova família com a saúde protegida e o futuro planejado.
                    </p>
                </div>

                {/* Grid de Cards de Compromisso */}
                <div className="row g-4 justify-content-center">
                    
                    {/* Card 1: Saúde */}
                    <div className="col-md-4 info-card">
                        <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ borderRadius: 'var(--border-radius-lg)'}}>
                            <div className="mb-3">
                                <i className="bi bi-stethoscope fs-1 text-primary"></i>
                            </div>
                            <h5 className="fw-bold mb-3">Saúde em Dia</h5>
                            <p className="text-muted small">
                            Todos os nossos animais são entregues vacinados e vermifugados. Nosso protocolo garante uma vida em família com imunidade protegida.
                            </p>
                        </div>
                    </div>

                    {/* Card 2: Castração */}
                    <div className="col-md-4 info-card">
                        <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ borderRadius: 'var(--border-radius-lg)' }}>
                            <div className="mb-3">
                                <i className="bi bi-scissors fs-1 text-danger"></i>
                            </div>
                            <h5 className="fw-bold mb-3">Castração Garantida</h5>
                            <p className="text-muted small">
                            Pets adultos saem castrados. Para filhotes, garantimos a castração agendada e gratuita assim que atingirem a idade ideal.
                            </p>
                        </div>
                    </div>

                    {/* Card 3: Trabalho Transparente */}
                    <div className="col-md-4 info-card">
                        <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ borderRadius: 'var(--border-radius-lg)' }}>
                            <div className="mb-3">
                                <i className="bi bi-shield-check fs-1 text-info"></i>
                            </div>
                            <h5 className="fw-bold mb-3">Trabalho Transparente</h5>
                            <p className="text-muted small">
                            A Patudos da Rua vive de doações. Ao adotar, você apoia uma corrente de resgate que valoriza o bem-estar animal acima de tudo.
                            </p>
                        </div>
                    </div>

                </div>

                {/* Frase de Efeito Inferior */}
                <div className="text-center mt-5">
                    <p className="fst-italic border-top pt-4">
                    "A adoção transforma vidas, mas a responsabilidade sustenta esse amor."
                    </p>
                </div>

            </div>
        </section>
    );
};

export default CommitmentSection;