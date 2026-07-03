import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import EventoForm from "../../components/FormEventoAdmin/EventoForm";
import EventoPreview from "../../components/FormEventoAdmin/EventoPreview";
import EventModal from "../../components/Event/EventModal";
import NavBarAdmin from "../../components/Layout/NavBarAdmin";
import AdminFooter from "../../components/Layout/AdminFooter";
import { URL_LOGO_PADRAO } from "../../utils/constants";
import { showWarning } from "../../utils/swalHelper";

const PostEvento = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    const isEditMode = Boolean(id);

    const [eventoData, setEventoData] = useState({
        titulo: "",
        descricao: "",
        endereco: "",
        data: "",
        horaISO: "",
        // Inicia com logo padrão — admin pode trocar a qualquer momento.
        urlFoto: URL_LOGO_PADRAO,
    });

    useEffect(() => {
        if (!isEditMode) return;
        const evento = location.state?.evento;
        if (!evento) {
            navigate("/admin", { replace: true });
            return;
        }
        setEventoData({
            id: evento.id,
            titulo: evento.titulo ?? evento.title ?? "",
            descricao: evento.descricao ?? "",
            endereco: evento.endereco ?? "",
            data: evento.data ?? evento.date ?? "",
            horaISO: (evento.horaISO ?? evento.horario ?? "").slice(0, 5),
            urlFoto: evento.urlFoto ?? evento.url_foto ?? URL_LOGO_PADRAO,
        });
    }, [isEditMode, location.state, navigate]);

    const handleDataChange = (newData) => {
        setEventoData((prev) =>
            typeof newData === "function" ? newData(prev) : newData
        );
    };

    const [showModal, setShowModal] = useState(false);
    const handleOpenModal = () => {
        const filled =
            eventoData.titulo &&
            eventoData.descricao &&
            eventoData.data &&
            eventoData.horaISO;
        if (filled) setShowModal(true);
        else
            showWarning(
                "Pré-visualização indisponível",
                "Preencha título, descrição, data e horário para visualizar o evento."
            );
    };

    const handleSaveSuccess = () => navigate("/admin");

    return (
        <div className="bg-light min-vh-100 d-flex flex-column" data-bs-theme="light">
            <NavBarAdmin />
            <Container className="py-4 flex-grow-1">
                <div className="mb-4">
                    <Link
                        to="/admin"
                        className="text-decoration-none text-dark fw-bold"
                    >
                        <i className="fas fa-arrow-left me-2"></i> Voltar ao Painel
                    </Link>
                </div>

                <Row className="g-4">
                    <Col lg={7}>
                        <EventoForm
                            data={eventoData}
                            onDataChange={handleDataChange}
                            onSuccess={handleSaveSuccess}
                        />
                    </Col>
                    <Col lg={5}>
                        <div className="sticky-top" style={{ top: "100px" }}>
                            <EventoPreview
                                data={eventoData}
                                onOpenPreviewModal={handleOpenModal}
                            />
                        </div>
                    </Col>
                </Row>
            </Container>
            <AdminFooter />
            <EventModal
                show={showModal}
                onClose={() => setShowModal(false)}
                evento={eventoData}
            />
        </div>
    );
};

export default PostEvento;
