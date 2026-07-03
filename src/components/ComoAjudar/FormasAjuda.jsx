import React from "react";

const alternativeWays = [
  { id: 1, title: "Lar Temporário", desc: "Acolha um pet em sua casa temporariamente enquanto ele aguarda adoção." },
  { id: 2, title: "Divulgação", desc: "Compartilhe nossos pets e eventos nas redes sociais para aumentar nossas chances de adoção." },
  { id: 3, title: "Apadrinhamento", desc: "Apadrinhe um pet e contribua mensalmente com seus cuidados, mesmo sem poder adotá-lo." },
  { id: 4, title: "Transporte", desc: "Ajude no transporte de animais para consultas veterinárias ou eventos de adoção." },
];

const FormasAjuda = () => {
  return (
    <div className="card p-4 p-md-5 border shadow-sm rounded-4 bg-white">
      <h2 className="fw-bold h4 text-dark mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Outras Formas de Ajudar
      </h2>
      <div className="d-flex flex-column gap-3">
        {alternativeWays.map((item) => (
          <div key={item.id} className="d-flex align-items-start gap-3 p-3 bg-light rounded-3">
            <div 
              className="bg-warning text-white fw-bold rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-1"
              style={{ width: "32px", height: "32px", fontFamily: "'Poppins', sans-serif" }}
            >
              {item.id}
            </div>
            <div>
              <h3 className="fw-bold h6 text-dark mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {item.title}
              </h3>
              <p className="text-muted small mb-0" style={{ fontFamily: "'Inter', sans-serif" }}>
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FormasAjuda;