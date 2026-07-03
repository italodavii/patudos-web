import React from "react";

const steps = [
  { step: "1", title: "Inscrição Online", desc: "Preencha o formulário nesta página informando seus dados e preferências." },
  { step: "2", title: "Entrevista", desc: "Nossa equipe de coordenação entrará em contato para um bate-papo inicial." },
  { step: "3", title: "Integração", desc: "Assista a uma rápida integração de segurança e boas práticas veterinárias." },
  { step: "4", title: "Mãos à Obra!", desc: "Pronto! Você começará a participar ativamente de nossas ações semanais." },
];

const VolunteerTimeline = () => {
  return (
    <div className="card p-4 border shadow-sm rounded-4 mb-5">
      <h2 className="fw-bold text-center mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Passo a Passo para se Tornar Voluntário
      </h2>
      <div className="row g-4 justify-content-center">
        {steps.map((item, idx) => (
          <div key={idx} className="col-12 col-sm-6 col-md-3 text-center position-relative">
            <div 
              className="mx-auto rounded-circle bg-warning text-white fw-bold h4 d-flex align-items-center justify-content-center shadow-sm mb-3"
              style={{ width: "48px", height: "48px", fontFamily: "'Poppins', sans-serif" }}
            >
              {item.step}
            </div>
            <h3 className="fw-bold h6 text-dark mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{item.title}</h3>
            <p className="text-muted small px-2 mb-0" style={{ fontFamily: "'Inter', sans-serif" }}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VolunteerTimeline;