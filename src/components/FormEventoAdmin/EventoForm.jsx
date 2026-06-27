import React, { useState, useCallback } from "react";
import { Form, Row, Col, Button } from "react-bootstrap";
import { default as Cropper } from "react-easy-crop";
import { getCroppedImg } from "../../utils/cropImage";
import { saveEvent, updateEvent } from "../../services/eventService";
import { uploadImage } from "../../services/cloudinaryService";
import { showSuccess, showError, showWarning } from "../../utils/swalHelper";
import { URL_LOGO_PADRAO } from "../../utils/constants";

// Limites de caracteres alinhados às colunas no Supabase.
const LIMITES = {
  titulo: 40,
  endereco: 50,
  descricao: 200,
};

const limiteAvisoStyle = { color: "#fbaf03", fontSize: "0.75rem", fontWeight: 500 };

// blob:/data: URL exige upload; URL https/http é Cloudinary já hospedada.
const isNewPhoto = (foto) =>
  typeof foto === "string" && (foto.startsWith("blob:") || foto.startsWith("data:"));

const blobUrlToFile = async (blobUrl) => {
  const blob = await (await fetch(blobUrl)).blob();
  return new File([blob], "evento-banner.jpg", { type: "image/jpeg" });
};

const EventoForm = ({ data, onDataChange, onSuccess }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [image, setImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isCropConfirmed, setIsCropConfirmed] = useState(false);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const isEditMode = Boolean(data?.id);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const limite = LIMITES[name];
    if (limite !== undefined && value.length > limite) return;
    onDataChange((prev) => ({ ...prev, [name]: value }));
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setIsCropConfirmed(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCropChange = (newCrop) => {
    setCrop(newCrop);
    setIsCropConfirmed(false);
  };
  const handleZoomChange = (e) => {
    setZoom(Number(e.target.value));
    setIsCropConfirmed(false);
  };
  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleConfirmCrop = async () => {
    try {
      if (image && croppedAreaPixels) {
        const cropped = await getCroppedImg(image, croppedAreaPixels);
        onDataChange((prev) => ({ ...prev, urlFoto: cropped }));
      }
      setIsCropConfirmed(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemovePhoto = () => {
    setImage(null);
    setIsCropConfirmed(false);
    onDataChange((prev) => ({ ...prev, urlFoto: URL_LOGO_PADRAO }));
    const input = document.getElementById("evento-banner-upload");
    if (input) input.value = "";
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (
      !data.titulo?.trim() ||
      !data.descricao?.trim() ||
      !data.endereco?.trim() ||
      !data.data ||
      !data.horaISO
    ) {
      showWarning(
        "Preencha todos os campos",
        "Título, descrição, endereço, data e horário são obrigatórios."
      );
      return;
    }

    setIsSaving(true);
    try {
      // Se admin não trocou banner, urlFoto é a URL Cloudinary atual (ou logo padrão).
      // Se trocou e confirmou recorte, vem como blob:/data: -> upload.
      let urlFoto = data.urlFoto || URL_LOGO_PADRAO;
      if (isNewPhoto(urlFoto)) {
        const file = await blobUrlToFile(urlFoto);
        urlFoto = await uploadImage(file);
      }

      const payload = {
        titulo: data.titulo.trim(),
        descricao: data.descricao.trim(),
        endereco: data.endereco.trim(),
        data: data.data,
        horaISO: data.horaISO,
        urlFoto,
      };

      if (isEditMode) {
        await updateEvent(data.id, payload);
        await showSuccess("Evento atualizado!");
      } else {
        await saveEvent(payload);
        await showSuccess("Evento cadastrado!");
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Erro ao salvar evento:", err);
      showError(
        isEditMode ? "Erro ao atualizar o evento" : "Erro ao salvar o evento",
        err.message
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
      <h3 className="fw-bold mb-4 text-dark">
        {isEditMode ? "Editar Evento" : "Novo Evento"}
      </h3>

      <Form>
        {/* Banner / Cropper */}
        <div className="mb-4">
          {!image && (!data.urlFoto || data.urlFoto === URL_LOGO_PADRAO) ? (
            <div
              className="d-flex flex-column align-items-center justify-content-center p-4 bg-light border rounded-4"
              style={{
                borderStyle: "dashed",
                borderWidth: "2px",
                borderColor: "#dee2e6",
                cursor: "pointer",
                minHeight: "260px",
              }}
              onClick={() => document.getElementById("evento-banner-upload").click()}
            >
              <input
                id="evento-banner-upload"
                type="file"
                onChange={onFileChange}
                className="d-none"
                accept="image/png, image/jpeg"
              />
              <img
                src={URL_LOGO_PADRAO}
                alt="Logo padrão"
                style={{ height: "100px", opacity: 0.85 }}
                className="mb-3"
              />
              <i className="fas fa-upload fa-lg text-muted mb-2"></i>
              <span className="text-muted fw-medium">
                Clique para escolher um banner
              </span>
              <span className="text-muted small">
                Sem banner? A logo padrão será usada.
              </span>
            </div>
          ) : image && !isCropConfirmed ? (
            <div
              className="cropper-container bg-dark rounded-4 overflow-hidden position-relative"
              style={{ height: "300px", touchAction: "none" }}
            >
              <Cropper
                image={image}
                crop={crop}
                zoom={zoom}
                aspect={16 / 9}
                onCropChange={handleCropChange}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
              <div
                className="position-absolute bottom-0 start-0 w-100 p-3"
                style={{ background: "linear-gradient(transparent, rgba(0,0,0,0.7))", zIndex: 10 }}
              >
                <Row className="align-items-center">
                  <Col xs="auto">
                    <i className="fas fa-search-minus text-white"></i>
                  </Col>
                  <Col>
                    <input
                      type="range"
                      value={zoom}
                      min={1}
                      max={3}
                      step={0.1}
                      onChange={handleZoomChange}
                      className="form-range w-100"
                    />
                  </Col>
                  <Col xs="auto">
                    <i className="fas fa-search-plus text-white"></i>
                  </Col>
                </Row>
                <div className="d-flex justify-content-between mt-3">
                  <Button
                    variant="light"
                    size="sm"
                    onClick={handleRemovePhoto}
                    className="fw-bold rounded-pill px-3"
                  >
                    <i className="fas fa-trash-alt me-2"></i> Trocar Banner
                  </Button>
                  <Button
                    variant="warning"
                    size="sm"
                    onClick={handleConfirmCrop}
                    className="fw-bold rounded-pill px-3 text-white"
                  >
                    <i className="fas fa-check me-2"></i> Confirmar Recorte
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="position-relative overflow-hidden rounded-4 border shadow-sm"
              style={{
                height: "260px",
                cursor: image ? "pointer" : "default",
                background: "#f8f9fa",
              }}
              onClick={() => {
                if (image) setIsCropConfirmed(false);
              }}
            >
              <img
                src={data.urlFoto}
                alt="Banner"
                className="w-100 h-100 object-fit-cover"
              />
              <div className="position-absolute top-0 end-0 p-3" style={{ zIndex: 15 }}>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemovePhoto();
                  }}
                  className="rounded-circle shadow-sm d-flex align-items-center justify-content-center"
                  style={{ width: "40px", height: "40px", padding: 0 }}
                  title="Trocar Banner"
                >
                  <i className="fas fa-trash-alt"></i>
                </Button>
              </div>
            </div>
          )}
          {/* Input file sempre acessível para troca de imagem */}
          <input
            id="evento-banner-upload"
            type="file"
            onChange={onFileChange}
            className="d-none"
            accept="image/png, image/jpeg"
          />
        </div>

        <Row className="g-4 mb-4">
          <Col md={12}>
            <Form.Group>
              <Form.Label className="small fw-bold text-muted">Título *</Form.Label>
              <Form.Control
                name="titulo"
                placeholder="Ex: Feira de Adoção Patudos"
                value={data.titulo || ""}
                onChange={handleInputChange}
                maxLength={LIMITES.titulo}
                className="py-2"
              />
              {data.titulo?.length === LIMITES.titulo && (
                <Form.Text className="d-block mt-1" style={limiteAvisoStyle}>
                  <i className="fa-solid fa-triangle-exclamation me-1"></i>
                  Limite de {LIMITES.titulo} caracteres atingido.
                </Form.Text>
              )}
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group>
              <Form.Label className="small fw-bold text-muted">Data *</Form.Label>
              <Form.Control
                type="date"
                name="data"
                value={data.data || ""}
                onChange={handleInputChange}
                className="py-2"
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Label className="small fw-bold text-muted">Horário *</Form.Label>
              <Form.Control
                type="time"
                name="horaISO"
                value={data.horaISO || ""}
                onChange={handleInputChange}
                className="py-2"
              />
            </Form.Group>
          </Col>

          <Col md={12}>
            <Form.Group>
              <Form.Label className="small fw-bold text-muted">Endereço *</Form.Label>
              <Form.Control
                name="endereco"
                placeholder="Local do evento"
                value={data.endereco || ""}
                onChange={handleInputChange}
                maxLength={LIMITES.endereco}
                className="py-2"
              />
              {data.endereco?.length === LIMITES.endereco && (
                <Form.Text className="d-block mt-1" style={limiteAvisoStyle}>
                  <i className="fa-solid fa-triangle-exclamation me-1"></i>
                  Limite de {LIMITES.endereco} caracteres atingido.
                </Form.Text>
              )}
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-4">
          <Form.Label className="small fw-bold text-muted">Descrição *</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            name="descricao"
            placeholder="Detalhes do evento..."
            value={data.descricao || ""}
            onChange={handleInputChange}
            maxLength={LIMITES.descricao}
            className="py-2"
          />
          {data.descricao?.length === LIMITES.descricao && (
            <Form.Text className="d-block mt-1" style={limiteAvisoStyle}>
              <i className="fa-solid fa-triangle-exclamation me-1"></i>
              Limite de {LIMITES.descricao} caracteres atingido.
            </Form.Text>
          )}
        </Form.Group>

        <Button
          variant="warning"
          className="w-100 mt-2 fw-bold text-white py-3 rounded-pill shadow-sm"
          onClick={handleSubmit}
          disabled={isSaving}
        >
          {isSaving ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>{" "}
              {isEditMode ? "Atualizando..." : "Salvando..."}
            </>
          ) : (
            <>
              <i className="fas fa-save me-2"></i>{" "}
              {isEditMode ? "ATUALIZAR EVENTO" : "SALVAR EVENTO"}
            </>
          )}
        </Button>
      </Form>
    </div>
  );
};

export default EventoForm;
