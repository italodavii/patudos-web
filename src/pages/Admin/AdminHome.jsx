import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col, Container } from "react-bootstrap";

import AdminStats from "../../components/Stats/AdminStats";
import NavBarAdmin from "../../components/Layout/NavBarAdmin";
import AdminFooter from "../../components/Layout/AdminFooter";
import ManagementList from "../../components/AdminSection/ManagementList";

import { getPets, adotarPet, deletePet } from "../../services/petService";
import { getEventsPaginados, deleteEvent } from "../../services/eventService";
import { confirmAction, showSuccess, showError } from "../../utils/swalHelper";

const AdminHome = ({ setTab }) => {
    const navigate = useNavigate();
    const [pets, setPets] = useState([]);
    const [eventos, setEventos] = useState([]);

    // Busca os dados ao carregar a página
    useEffect(() => {
        const loadData = async () => {
            try {
                const [petsResponse, eventosResponse] = await Promise.all([
                    getPets({ status: 'disponivel', paginado: true, size: 50 }),
                    getEventsPaginados({ page: 0, size: 50 }),
                ]);

                setPets(petsResponse.content || petsResponse);
                setEventos(eventosResponse.content || []);
            } catch (error) {
                console.error("Erro ao carregar dados do admin:", error);
            }
        };
        loadData();
    }, []);

    // Handlers para Pets
    const handleEditPet = (pet) => {
        navigate(`/admin/edit-pet/${pet.id}`, { state: { pet } });
    };

    const handleDeletePet = async (id) => {
        const confirmed = await confirmAction({
            title: "Excluir pet?",
            text: "Esta ação removerá o pet do catálogo. Você poderá reativá-lo depois pelo banco.",
            confirmText: "Sim, excluir",
            icon: "warning",
        });
        if (!confirmed) return;

        try {
            await deletePet(id);
            setPets(prev => prev.filter(p => p.id !== id));
            showSuccess("Pet removido");
        } catch (error) {
            console.error("Erro ao excluir pet:", error);
            showError("Não foi possível excluir o pet", error.message);
        }
    };

    const handleAdoptPet = async (pet) => {
        const confirmed = await confirmAction({
            title: `Marcar ${pet.nome} como adotado?`,
            text: "O pet sairá da lista de disponíveis.",
            confirmText: "Confirmar adoção",
            icon: "question",
        });
        if (!confirmed) return;

        try {
            await adotarPet(pet.id);
            setPets(prev => prev.filter(p => p.id !== pet.id));
            showSuccess(`${pet.nome} foi para um novo lar!`, "🏠🐾");
        } catch (error) {
            console.error("Erro ao adotar pet:", error);
            showError("Não foi possível atualizar o status do pet", error.message);
        }
    };

    // Handlers para Eventos
    const handleEditEvent = (evento) => {
        navigate(`/admin/edit-evento/${evento.id}`, { state: { evento } });
    };

    const handleDeleteEvent = async (id) => {
        const confirmed = await confirmAction({
            title: "Cancelar evento?",
            text: "O evento será removido do catálogo.",
            confirmText: "Sim, cancelar evento",
            icon: "warning",
        });
        if (!confirmed) return;

        try {
            await deleteEvent(id);
            setEventos(prev => prev.filter(e => e.id !== id));
            showSuccess("Evento cancelado");
        } catch (error) {
            console.error("Erro ao excluir evento:", error);
            showError("Não foi possível cancelar o evento", error.message);
        }
    };

    return (
        <div className="bg-light min-vh-100">
            <NavBarAdmin />

            <Container fluid className="px-4 py-4">
                <div className="mb-4">
                    <h2 className="fw-bold text-dark">Dashboard Administrativo</h2>
                    <p className="text-muted small">Gerencie os animais e eventos da ONG Patudos da Rua.</p>
                </div>

                {/* Grid de Estatísticas */}
                <AdminStats />

                <Row className="g-4 mt-2">
                    <Col lg={6}>
                        <ManagementList
                            title="Gerenciar Pets"
                            buttonText="Adicionar Pet"
                            icon="fa-paw"
                            items={pets}
                            onAdd={() => navigate('/admin/post-pet')}
                            onEdit={handleEditPet}
                            onDelete={handleDeletePet}
                            onAdopt={handleAdoptPet}
                        />
                    </Col>
                    <Col lg={6}>
                        <ManagementList
                            title="Gerenciar Eventos"
                            buttonText="Novo Evento"
                            icon="fa-calendar-alt"
                            items={eventos}
                            onAdd={() => navigate('/admin/post-evento')}
                            onEdit={handleEditEvent}
                            onDelete={handleDeleteEvent}
                        />
                    </Col>
                </Row>
            </Container>

            <AdminFooter />
        </div>
    );
};

export default AdminHome;