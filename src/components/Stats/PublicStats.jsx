import { useState, useEffect } from 'react';
import { getDashboardDataPublic } from '../../services/statsService';

const PublicStats = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        async function fetchStats() {
            const data = await getDashboardDataPublic();
            setStats(data);
        }
        fetchStats();
    }, []);

    // Enquanto carrega, mostra 0 como fallback
    const totalHistorico = stats?.totalPetsHistorico ?? 0;
    const adotados = stats?.petsAdotados ?? 0;
    const disponiveis = stats?.petsDisponiveis ?? 0;

    return (
        <div className="d-flex flex-wrap gap-4 mb-4 mb-lg-5 justify-content-center justify-content-lg-start">
            <div className="text-center">
                <h3 className="fw-bold mb-0" style={{ color: 'var(--primary-color)' }}>
                    {totalHistorico}+
                </h3>
                <small className="text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem' }}>
                    Vidas Salvas
                </small>
            </div>
            <div className="text-center">
                <h3 className="fw-bold mb-0" style={{ color: 'var(--primary-color)' }}>
                    {adotados}
                </h3>
                <small className="text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem' }}>
                    Adotados
                </small>
            </div>
            <div className="text-center">
                <h3 className="fw-bold mb-0" style={{ color: 'var(--primary-color)' }}>
                    {disponiveis}
                </h3>
                <small className="text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem' }}>
                    Esperando por você
                </small>
            </div>
        </div>
    );
};

export default PublicStats;
