import { useEffect, useState } from "react";
import { Row, Col, Card } from "react-bootstrap";
import { getDashboardDataAdmin } from "../../services/statsService";

// Sub-componente para manter o padrão visual e facilitar manutenção
const StatItem = ({ title, value, icon, colorClass }) => (
    <Col xs={6} md={4} lg={2} className="mb-4 d-flex justify-content-center">
        <div className="card border-0 shadow-sm rounded-4 w-100 py-4 px-2 d-flex flex-column align-items-center bg-white">
            {/* Ícone dentro do círculo colorido suave */}
            <div
                className={`rounded-circle d-flex align-items-center justify-content-center mb-3 bg-opacity-10 ${colorClass}`}
                style={{ width: '60px', height: '60px' }}
            >
                <i className={`fas ${icon} fs-4 ${colorClass.replace('bg-', 'text-')}`}></i>
            </div>

            {/* Valor em destaque */}
            <h2 className="fw-bold mb-1 text-dark" style={{ fontSize: '1.8rem' }}>
                {value || 0}
            </h2>

            {/* Legenda em cinza e letras maiúsculas curtas */}
            <span
                className="text-muted fw-bold text-uppercase text-center"
                style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}
            >
                {title}
            </span>
        </div>
    </Col>
);

const AdminStats = () => {
    const [stats, setStats] = useState({
        totalPetsAtivos: 0,
        petsAdotados: 0,
        petsDisponiveis: 0,
        totalPetsHistorico: 0,
        eventosAgendados: 0,
        totalEventosAgendados: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const statsData = await getDashboardDataAdmin();
                setStats(statsData);
            } catch (error) {
                console.error("Erro ao buscar estatísticas:", error);
            }
        };
        fetchStats();
    }, []);

    // Configuração dos cards para o loop
    const statConfigs = [
        { title: "Pets Ativos", value: stats.totalPetsAtivos, icon: "fa-paw", color: "bg-primary" },
        { title: "Adotados", value: stats.petsAdotados, icon: "fa-heart", color: "bg-success" },
        { title: "Aguardando Lar", value: stats.petsDisponiveis, icon: "fa-home", color: "bg-warning" },
        { title: "Total Histórico", value: stats.totalPetsHistorico, icon: "fa-history", color: "bg-info" },
        { title: "Eventos Próximos", value: stats.eventosAgendados, icon: "fa-calendar-day", color: "bg-danger" },
        { title: "Total Eventos", value: stats.totalEventosAgendados, icon: "fa-check-double", color: "bg-secondary" },
    ];

    return (
        <Row className="g-3 mb-4">
            {statConfigs.map((item, index) => (
                <StatItem
                    key={index}
                    title={item.title}
                    value={item.value}
                    icon={item.icon}
                    colorClass={item.color}
                />
            ))}
        </Row>
    );
};

export default AdminStats;