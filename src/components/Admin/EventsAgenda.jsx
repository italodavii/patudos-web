import React from "react";
import { Card } from "react-bootstrap";

const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

// Timeline dos próximos eventos (recebe já ordenados por data asc). Clicável → popup.
const EventsAgenda = ({ events = [], onEventClick }) => (
    <Card className="border-0 shadow-sm rounded-4 h-100">
        <Card.Body>
            <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="fw-bold mb-0" style={{ fontSize: "0.9rem", color: "#2b3440" }}>Próximos eventos</h2>
                <span className="text-muted small">{events.length} agendado{events.length === 1 ? "" : "s"}</span>
            </div>

            {events.length === 0 ? (
                <p className="text-muted small text-center py-4 mb-0">Nenhum evento agendado.</p>
            ) : (
                events.map((e, i) => {
                    const partes = (e.data || e.date || "").split("-");
                    const dia = partes[2] || "--";
                    const mes = partes[1] ? MESES[parseInt(partes[1], 10) - 1] : "";
                    return (
                        <div
                            key={e.id ?? i}
                            className={`d-flex align-items-center gap-3 py-2 admin-agenda-row ${i < events.length - 1 ? "border-bottom" : ""}`}
                            onClick={() => onEventClick?.(e)}
                            title="Ver detalhes"
                        >
                            <div className="text-center rounded-3 px-2 py-1 flex-shrink-0" style={{ background: "#eaf2fb", minWidth: 46 }}>
                                <div className="fw-bold lh-1" style={{ color: "var(--secondary-color)" }}>{dia}</div>
                                <div style={{ fontSize: "0.6rem", fontWeight: 600, color: "var(--secondary-color)" }}>{mes}</div>
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div className="fw-medium small text-truncate admin-agenda-title" style={{ color: "#2b3440" }}>{e.titulo || e.title}</div>
                                <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                                    <i className="fas fa-location-dot me-1" aria-hidden="true"></i>{e.endereco || "—"}
                                </div>
                            </div>
                        </div>
                    );
                })
            )}
        </Card.Body>
    </Card>
);

export default EventsAgenda;
