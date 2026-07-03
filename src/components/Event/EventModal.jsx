import React, { useEffect } from "react";
import { abrirMapa } from "../../utils/mapsUrl";

const formatDate = (raw) => {
  if (!raw) return "";
  // Aceita "yyyy-MM-dd" (LocalDate) e ISO completo
  const ymd = raw.length >= 10 ? raw.slice(0, 10) : raw;
  const [y, m, d] = ymd.split("-").map(Number);
  if (!y || !m || !d) return raw;
  return new Date(y, m - 1, d).toLocaleDateString("pt-BR");
};

const formatTime = (raw) => (raw ? raw.slice(0, 5) : ""); // "HH:mm:ss" -> "HH:mm"

const EventModal = ({ evento, show, onClose }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const isVisible = show !== undefined ? show : !!evento;
  if (!isVisible || !evento) return null;

  // Aceita evento vindo da API (urlFoto/titulo/data/horaISO) e do form/Home (url_foto/title/date/horario)
  const foto = evento.urlFoto || evento.url_foto;
  const titulo = evento.titulo || evento.title;
  const data = evento.data || evento.date;
  const hora = evento.horaISO || evento.horario;

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content border-0 shadow rounded-4 overflow-hidden">
          <div className="modal-header border-0">
            <h5 id="event-modal-title" className="modal-title fw-bold">
              {titulo}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            <div className="row g-4">
              <div className="col-md-6">
                <div className="ratio ratio-4x3 rounded-4 overflow-hidden bg-light">
                  {foto ? (
                    <img src={foto} className="w-100 h-100 object-fit-cover" alt={titulo} />
                  ) : (
                    <div className="d-flex align-items-center justify-content-center text-muted">
                      <i className="fas fa-calendar-alt fa-3x opacity-25"></i>
                    </div>
                  )}
                </div>
              </div>
              <div className="col-md-6 d-flex flex-column">
                <div className="text-muted small mb-3">
                  <div className="mb-1">
                    <i className="fa-solid fa-calendar-days me-2 text-warning"></i>
                    {formatDate(data)}
                  </div>
                  <div className="mb-1">
                    <i className="fa-solid fa-clock me-2 text-warning"></i>
                    {formatTime(hora)}
                  </div>
                  {evento.endereco && (
                    <div>
                      <i className="fa-solid fa-location-dot me-2 text-warning"></i>
                      {evento.endereco}
                    </div>
                  )}
                </div>
                <p className="text-muted flex-grow-1">{evento.descricao}</p>
                {evento.endereco && (
                  <button
                    type="button"
                    className="btn fw-bold text-white rounded-pill w-100 mt-2"
                    style={{ backgroundColor: "var(--primary-color)", border: "none" }}
                    onClick={() => abrirMapa(evento.endereco)}
                  >
                    <i className="fa-solid fa-location-dot me-2"></i>Ver no Mapa
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventModal;
