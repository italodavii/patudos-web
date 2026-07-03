import React from "react";
import { Card } from "react-bootstrap";

const R = 42;
const C = 2 * Math.PI * R;
const round = (n) => Math.round(n * 100) / 100;

// Donut SVG com dois arcos (cães laranja / gatos azul), sem biblioteca.
const SpeciesDonut = ({ caes = 0, gatos = 0 }) => {
    const total = caes + gatos;
    const caesLen = total ? (caes / total) * C : 0;
    const gatosLen = total ? (gatos / total) * C : 0;

    return (
        <Card className="border-0 shadow-sm rounded-4 h-100">
            <Card.Body>
                <h2 className="fw-bold mb-0" style={{ fontSize: "0.9rem", color: "#2b3440" }}>Pets por espécie</h2>
                <div className="d-flex align-items-center gap-3 py-4">
                    <div className="admin-donut flex-shrink-0">
                        <svg viewBox="0 0 100 100" width="100" height="100" style={{ transform: "rotate(-90deg)" }} aria-hidden="true">
                            <circle cx="50" cy="50" r={R} fill="none" stroke="#eef0f2" strokeWidth="13" />
                            {caes > 0 && (
                                <circle cx="50" cy="50" r={R} fill="none" stroke="var(--primary-color)" strokeWidth="13"
                                    strokeDasharray={`${round(caesLen)} ${round(C - caesLen)}`} />
                            )}
                            {gatos > 0 && (
                                <circle cx="50" cy="50" r={R} fill="none" stroke="var(--secondary-color)" strokeWidth="13"
                                    strokeDasharray={`${round(gatosLen)} ${round(C - gatosLen)}`} strokeDashoffset={round(-caesLen)} />
                            )}
                        </svg>
                        <div className="admin-donut-center d-flex flex-column align-items-center justify-content-center">
                            <strong style={{ fontSize: "1.4rem", color: "#2b3440", lineHeight: 1 }}>{total}</strong>
                            <span className="text-muted" style={{ fontSize: "0.65rem" }}>pets</span>
                        </div>
                    </div>

                    <div className="flex-grow-1 small">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <span className="rounded-1 d-inline-block" style={{ width: 10, height: 10, background: "var(--primary-color)" }}></span>
                            Cães <strong className="ms-auto" style={{ color: "#2b3440" }}>{caes}</strong>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <span className="rounded-1 d-inline-block" style={{ width: 10, height: 10, background: "var(--secondary-color)" }}></span>
                            Gatos <strong className="ms-auto" style={{ color: "#2b3440" }}>{gatos}</strong>
                        </div>
                    </div>
                </div>
            </Card.Body>
        </Card>
    );
};

export default SpeciesDonut;
