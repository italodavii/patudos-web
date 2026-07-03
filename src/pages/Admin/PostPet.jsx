import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import PetForm from "../../components/FormPetAdmin/PetForm";
import PetPreview from "../../components/FormPetAdmin/PetPreview";
import NavBarAdmin from "../../components/Layout/NavBarAdmin";
import AdminFooter from "../../components/Layout/AdminFooter";
import PetModal from "../../components/Pets/PetModal";
import { showWarning } from "../../utils/swalHelper";

const PostPet = ({ children }) => {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    const isEditMode = Boolean(id);

    // Backend grava especie/genero/idade em lowercase ("cachorro", "macho").
    // As <option>s usam capitalizado ("Cachorro", "Macho") — precisa normalizar
    // ao hidratar para que o <select> consiga casar o value.
    const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

    // Defaults batem com as opções dos <Form.Select> em PetForm.
    // Sem isso, o estado fica com placeholders ("Espécie", "Gênero", "Idade")
    // que não existem nas options — o select mostra a 1ª opção mas o state nunca muda.
    const [petData, setPetData] = useState({
        nome: "",
        especie: "Cachorro",
        idade: "Adulto",
        sexo: "Macho",
        descricao: "",
        foto: null,
        vacinado: false,
        castrado: false,
        vermifugado: false,
    });

    // Em modo edição, carrega o pet vindo do state da navegação.
    // Sem state (ex.: refresh F5), volta ao painel — endpoint GET /pets/{id} ainda não existe.
    useEffect(() => {
        if (!isEditMode) return;
        const pet = location.state?.pet;
        if (!pet) {
            navigate("/admin", { replace: true });
            return;
        }
        setPetData({
            id: pet.id,
            nome: pet.nome ?? "",
            especie: capitalize(pet.especie) ?? "Cachorro",
            idade: capitalize(pet.idade) ?? "Adulto",
            sexo: capitalize(pet.genero) ?? "Macho",
            descricao: pet.descricao ?? "",
            foto: pet.urlFoto ?? null,
            vacinado: pet.vacinado ?? false,
            castrado: pet.castrado ?? false,
            vermifugado: pet.vermifugado ?? false,
        });
    }, [isEditMode, location.state, navigate]);

    const handleDataChange = (newData) => {
        setPetData(prev => typeof newData === 'function' ? newData(prev) : newData);
    };

    const handleSaveSuccess = () => {
        navigate("/admin");
    };

    const [showModal, setShowModal] = useState(false);

    const handleOpenModal = () => {
        const isFilled = petData.nome &&
            petData.especie !== "Espécie" &&
            petData.idade !== "Idade" &&
            petData.sexo !== "Gênero" &&
            petData.descricao &&
            petData.foto;

        if (isFilled) {
            setShowModal(true);
        } else {
            showWarning(
                "Pré-visualização indisponível",
                "Preencha todos os campos e confirme a foto para visualizar."
            );
        }
    };
    const handleCloseModal = () => setShowModal(false);

    return (
        <div className="bg-light min-vh-100 d-flex flex-column" data-bs-theme="light">
            <NavBarAdmin />
            <Container className="py-4 flex-grow-1">
                <div className="mb-4">
                    <Link to="/admin" className="text-decoration-none text-dark fw-bold">
                        <i className="fas fa-arrow-left me-2"></i> Voltar ao Painel
                    </Link>
                </div>

                <Row className="g-4">
                    {/* Lado Esquerdo: Formulário */}
                    <Col lg={7}>
                        <PetForm data={petData} onDataChange={handleDataChange} onSuccess={handleSaveSuccess} />
                    </Col>

                    {/* Lado Direito: Preview (Fica fixo no scroll) */}
                    <Col lg={5}>
                        <div className="sticky-top" style={{ top: "100px" }}>
                            <PetPreview data={petData} onOpenPreviewModal={handleOpenModal} />
                        </div>
                    </Col>
                </Row>
            </Container>
            <AdminFooter />
            <PetModal
                show={showModal}
                onClose={handleCloseModal}
                pet={petData}
            />
        </div>
    );
};

export default PostPet;