import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Nav, Badge } from "react-bootstrap";
import logo from "../../assets/branding/logo-sf.png";
import { getPendentesCount } from "../../services/intencaoService";

const NAV_ITEMS = [
    { key: "overview", label: "Visão geral", icon: "fa-gauge-high" },
    { key: "pets", label: "Pets", icon: "fa-paw" },
    { key: "eventos", label: "Eventos", icon: "fa-calendar-day" },
];

const itemClass = (active) =>
    `admin-nav text-start d-flex align-items-center gap-2 w-100 rounded-3 px-3 py-2 mb-1 ${active ? "active" : ""}`;

const AdminSidebar = ({ active, onSelect }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [pendentes, setPendentes] = useState(0);

    // Badge de intenções pendentes (área admin — token presente).
    // Recarrega na montagem e quando a tela de Intenções sinaliza uma mudança
    // (aprovar/recusar), pro badge atualizar ao vivo sem precisar dar reload.
    useEffect(() => {
        const carregar = () => getPendentesCount().then(setPendentes).catch(() => setPendentes(0));
        carregar();
        window.addEventListener("intencoes:changed", carregar);
        return () => window.removeEventListener("intencoes:changed", carregar);
    }, []);

    const naIntencoes = location.pathname.startsWith("/admin/intencoes");

    return (
        <div className="admin-sidebar bg-white border-end p-3 d-flex flex-column">
            <div className="d-flex align-items-center gap-2 px-1 pb-3">
                <img src={logo} alt="Patudos da Rua" width="34" height="34" className="rounded-2" />
                <span className="lh-1 fw-bold">
                    <span style={{ color: "var(--primary-color)", fontSize: "0.95rem" }}>PATUDOS</span><br />
                    <span style={{ color: "var(--secondary-color)", fontSize: "0.65rem", letterSpacing: "1px" }}>DA RUA</span>
                </span>
            </div>

            <div className="text-muted px-2 pb-1" style={{ fontSize: "0.66rem", letterSpacing: "0.6px" }}>PAINEL</div>
            <Nav className="flex-column">
                {NAV_ITEMS.map((item) => (
                    <button key={item.key} type="button" className={itemClass(active === item.key)} onClick={() => onSelect(item.key)}>
                        <i className={`fas ${item.icon}`} style={{ width: 18 }} aria-hidden="true"></i> {item.label}
                    </button>
                ))}

                {/* Intenções de adoção — rota própria, com badge de pendentes */}
                <button type="button" className={itemClass(active === "intencoes" || naIntencoes)} onClick={() => navigate("/admin/intencoes")}>
                    <i className="fas fa-clipboard-list" style={{ width: 18 }} aria-hidden="true"></i>
                    <span className="flex-grow-1">Intenções de Adoção</span>
                    {pendentes > 0 && <Badge bg="danger" pill>{pendentes}</Badge>}
                </button>
            </Nav>

            <div className="mt-auto border-top pt-2">
                <button type="button" className={itemClass(false)} onClick={() => navigate("/home")}>
                    <i className="fas fa-globe" style={{ width: 18 }} aria-hidden="true"></i> Ver site
                </button>
                <button type="button" className={itemClass(false)} onClick={() => navigate("/home")}>
                    <i className="fas fa-right-from-bracket" style={{ width: 18 }} aria-hidden="true"></i> Sair
                </button>
            </div>
        </div>
    );
};

export default AdminSidebar;
