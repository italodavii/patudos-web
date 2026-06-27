import React from "react";

const formatDate = (raw) => {
  if (!raw) return "Data";
  const ymd = raw.length >= 10 ? raw.slice(0, 10) : raw;
  const [y, m, d] = ymd.split("-").map(Number);
  if (!y || !m || !d) return raw;
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR");
};
const formatTime = (raw) => (raw ? raw.slice(0, 5) : "Horário");

const EventoPreview = ({ data, onOpenPreviewModal }) => {
  return (
    <div
      className="text-center p-4 rounded-4 border-2"
      style={{
        backgroundColor: "#FFFBEB",
        border: "2px dashed var(--primary-color)",
        maxWidth: "380px",
      }}
    >
      <h6
        className="fw-bold mb-4 text-uppercase"
        style={{ fontSize: "0.9rem", color: "var(--primary-color)", letterSpacing: "1px" }}
      >
        Pré-visualização
      </h6>

      <div
        className="card border-0 shadow-sm rounded-4 overflow-hidden mb-3 mx-auto"
        style={{ maxWidth: "320px" }}
      >
        <div style={{ height: "200px", background: "#f8f9fa" }} className="position-relative">
          {data.urlFoto ? (
            <img src={data.urlFoto} className="w-100 h-100 object-fit-cover" alt="Banner" />
          ) : (
            <div className="d-flex align-items-center justify-content-center h-100 text-muted">
              <i className="fas fa-calendar-alt fa-3x opacity-25"></i>
            </div>
          )}
        </div>

        <div className="card-body text-start p-3">
          <span
            className="fw-bold text-uppercase d-block mb-2"
            style={{ color: "var(--primary-color)", fontSize: "0.7rem", letterSpacing: "1px" }}
          >
            Próximo Evento
          </span>
          <h5 className="fw-bold mb-2 text-dark">{data.titulo || "Título do Evento"}</h5>

          <div className="text-muted small mb-3">
            <i className="fa-solid fa-calendar-days me-1"></i>
            {formatDate(data.data)}
            <span className="mx-2">•</span>
            <i className="fa-solid fa-clock me-1"></i>
            {formatTime(data.horaISO)}
          </div>

          <button
            className="btn w-100 fw-bold text-white border-0 py-2 rounded shadow-sm"
            style={{ backgroundColor: "#fbaf03" }}
            onClick={onOpenPreviewModal}
          >
            Saiba Mais
          </button>
        </div>
      </div>

      <p className="text-muted small mt-3 mb-0" style={{ fontSize: "0.8rem" }}>
        Clique em "Saiba Mais" para testar a visualização completa.
      </p>
    </div>
  );
};

export default EventoPreview;
