import React from "react";

const volunteerRoles = [
  {
    icon: "fa-heart",
    title: "Cuidado de Animais",
    desc: "Alimente, dê banho, brinque e ajude a socializar os animais acolhidos, proporcionando amor e cuidado.",
    color: "bg-danger-subtle text-danger",
  },
  {
    icon: "fa-house",
    title: "Lar Temporário",
    desc: "Acolha temporariamente um patudo em sua casa até que ele encontre sua família definitiva (custos de ração/vet pagos pela ONG).",
    color: "bg-info-subtle text-info",
  },
  {
    icon: "fa-calendar-day",
    title: "Eventos e Feiras",
    desc: "Auxilie na organização e recepção de feiras de adoção, mutirões de castração e ações de arrecadação.",
    color: "bg-warning-subtle text-warning-emphasis",
  },
  {
    icon: "fa-car",
    title: "Transporte Solidário",
    desc: "Ajude transportando animais para consultas veterinárias, procedimentos cirúrgicos ou locais de eventos.",
    color: "bg-success-subtle text-success",
  },
  {
    icon: "fa-bullhorn",
    title: "Divulgação e Redes",
    desc: "Ajude com fotografia, design gráfico, edição de vídeos ou publicações em redes sociais para ampliar nosso alcance.",
    color: "bg-primary-subtle text-primary",
  },
];

const VolunteerRoles = () => {
  return (
    <div className="mb-5">
      <h2 className="fw-bold text-center mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Como você pode nos ajudar?
      </h2>
      <div className="row g-4">
        {volunteerRoles.map((role, idx) => (
          <div key={idx} className="col-12 col-md-6 col-lg-4">
            <div className="card h-100 p-4 border shadow-sm rounded-4 flex-row gap-3">
              <div
                className={`rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 ${role.color}`}
                style={{ width: "48px", height: "48px" }}
              >
                <i className={`fas ${role.icon} fs-5`}></i>
              </div>
              <div>
                <h3 className="fw-bold h5 text-dark mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  {role.title}
                </h3>
                <p className="text-muted small mb-0" style={{ fontFamily: "'Inter', sans-serif", lineHeight: "1.5" }}>
                  {role.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VolunteerRoles;