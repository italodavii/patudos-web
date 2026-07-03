import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col } from "react-bootstrap";

import AdminLayout from "../../components/Layout/AdminLayout";
import DashboardHeader from "../../components/Admin/DashboardHeader";
import FeaturedPet from "../../components/Admin/FeaturedPet";
import KpiCards from "../../components/Admin/KpiCards";
import SpeciesDonut from "../../components/Admin/SpeciesDonut";
import EventsAgenda from "../../components/Admin/EventsAgenda";
import ManagementTable from "../../components/Admin/ManagementTable";
import PetModal from "../../components/Pets/PetModal";
import EventModal from "../../components/Event/EventModal";

import { getPets, adotarPet, deletePet } from "../../services/petService";
import { getEventsPaginados, deleteEvent } from "../../services/eventService";
import { confirmAction, showSuccess, showError } from "../../utils/swalHelper";

const contarEspecie = (lista, alvo) =>
    (lista || []).filter((p) => p.especie?.toLowerCase().trim() === alvo).length;

const AdminHome = () => {
    const navigate = useNavigate();
    const [pets, setPets] = useState([]);
    const [eventos, setEventos] = useState([]);
    const [activeNav, setActiveNav] = useState("overview");
    const [manageTab, setManageTab] = useState("pets");
    const [selectedPet, setSelectedPet] = useState(null);
    const [selectedEvento, setSelectedEvento] = useState(null);
    const manageRef = useRef(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [petsResponse, eventosResponse] = await Promise.all([
                    getPets({ status: "disponivel", paginado: true, size: 50 }),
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

    // Navegação da sidebar: "Pets"/"Eventos" trocam a aba da gestão e rolam até ela.
    const handleNav = (key) => {
        setActiveNav(key);
        if (key === "overview") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            setManageTab(key);
            manageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    const handleTabChange = (key) => {
        setManageTab(key);
        setActiveNav(key);
    };

    // Handlers de Pets
    const handleEditPet = (pet) => navigate(`/admin/edit-pet/${pet.id}`, { state: { pet } });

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
            setPets((prev) => prev.filter((p) => p.id !== id));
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
            setPets((prev) => prev.filter((p) => p.id !== pet.id));
            showSuccess(`${pet.nome} foi para um novo lar!`, "🏠🐾");
        } catch (error) {
            console.error("Erro ao adotar pet:", error);
            showError("Não foi possível atualizar o status do pet", error.message);
        }
    };

    // Handlers de Eventos
    const handleEditEvent = (evento) => navigate(`/admin/edit-evento/${evento.id}`, { state: { evento } });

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
            setEventos((prev) => prev.filter((e) => e.id !== id));
            showSuccess("Evento cancelado");
        } catch (error) {
            console.error("Erro ao excluir evento:", error);
            showError("Não foi possível cancelar o evento", error.message);
        }
    };

    // Dados derivados
    const petMaisAntigo = pets.length
        ? pets.reduce((a, b) => (new Date(a.criadoEm) <= new Date(b.criadoEm) ? a : b))
        : null;
    const caes = contarEspecie(pets, "cachorro");
    const gatos = contarEspecie(pets, "gato");
    const proximosEventos = eventos.slice(0, 3);

    return (
        <AdminLayout active={activeNav} onSelect={handleNav}>
            <DashboardHeader />

            <FeaturedPet pet={petMaisAntigo} onView={setSelectedPet} />

            <KpiCards />

            <Row className="g-3 mb-3">
                <Col xs={12} md={5}>
                    <SpeciesDonut caes={caes} gatos={gatos} />
                </Col>
                <Col xs={12} md={7}>
                    <EventsAgenda events={proximosEventos} onEventClick={setSelectedEvento} />
                </Col>
            </Row>

            <div ref={manageRef}>
                <ManagementTable
                    activeTab={manageTab}
                    onTabChange={handleTabChange}
                    pets={pets}
                    eventos={eventos}
                    onViewPet={setSelectedPet}
                    onViewEvent={setSelectedEvento}
                    onAddPet={() => navigate("/admin/post-pet")}
                    onEditPet={handleEditPet}
                    onDeletePet={handleDeletePet}
                    onAdoptPet={handleAdoptPet}
                    onAddEvent={() => navigate("/admin/post-evento")}
                    onEditEvent={handleEditEvent}
                    onDeleteEvent={handleDeleteEvent}
                />
            </div>

            <PetModal pet={selectedPet} onClose={() => setSelectedPet(null)} />
            <EventModal evento={selectedEvento} onClose={() => setSelectedEvento(null)} />
        </AdminLayout>
    );
};

export default AdminHome;
