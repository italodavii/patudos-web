import React, { useState } from "react";
import confetti from "canvas-confetti";

const PickupForm = () => {
  const [pickupRequested, setPickupRequested] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [itemsDescription, setItemsDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePickupSubmit = (e) => {
    e.preventDefault();
    if (!name || !address || !phone || !itemsDescription) {
      alert("Por favor, preencha todos os campos do formulário de coleta.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPickupRequested(true);
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.8 },
        colors: ["#2F80ED", "#2D9CDB", "#56CCF2", "#1890FF"]
      });
    }, 1200);
  };

  if (pickupRequested) {
    return (
      <div className="text-center py-4 d-flex flex-column align-items-center">
        <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center mb-4" style={{ width: "64px", height: "64px" }}>
          <i className="fas fa-check fa-lg"></i>
        </div>
        <h3 className="fw-bold text-dark mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
          Coleta Solicitada!
        </h3>
        <p className="text-muted small px-3 mb-4" style={{ fontFamily: "'Inter', sans-serif", maxWidth: "480px", lineHeight: "1.6" }}>
          Olá <strong>{name}</strong>! Recebemos a sua solicitação. Nosso motorista parceiro entrará em contato via WhatsApp/telefone em até 48 horas para agendar a retirada no endereço <strong>{address}</strong>.
        </p>
        <button
          onClick={() => setPickupRequested(false)}
          className="btn btn-primary fw-semibold px-4 py-2 small shadow-sm"
        >
          Solicitar Nova Coleta
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex align-items-start gap-3 mb-4">
        <i className="fas fa-truck text-primary flex-shrink-0 fa-lg mt-1"></i>
        <div>
          <h2 className="fw-bold h4 text-dark mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Solicitar Coleta em Domicílio
          </h2>
          <p className="text-muted small mb-0" style={{ fontFamily: "'Inter', sans-serif" }}>
            Para doações pesadas ou volumosas (como gaiolas grandes, casinhas de madeira, ou grandes volumes de ração), podemos agendar uma coleta na sua casa.
          </p>
        </div>
      </div>

      <form onSubmit={handlePickupSubmit} className="d-flex flex-column gap-3 mt-2">
        <div>
          <label className="form-label fw-semibold text-dark small mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Nome Completo
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className="form-control py-2"
          />
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark small mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Endereço de Retirada
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Rua, número, bairro - Cidade"
              className="form-control py-2"
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark small mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
              WhatsApp de Contato
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(DD) 99999-9999"
              className="form-control py-2"
            />
          </div>
        </div>

        <div>
          <label className="form-label fw-semibold text-dark small mb-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Quais itens você deseja doar?
          </label>
          <textarea
            rows={3}
            required
            value={itemsDescription}
            onChange={(e) => setItemsDescription(e.target.value)}
            placeholder="Ex: 2 sacos de ração de cão 15kg, 1 casinha plástica tamanho G, cobertor..."
            className="form-control"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 mt-2 shadow-sm"
          style={{ backgroundColor: 'var(--primary-color)', color: 'white' }}
        >
          {loading ? (
            <>
              <div className="spinner-border spinner-border-sm text-light" role="status" />
              Enviando solicitação...
            </>
          ) : (
            "Solicitar Agendamento de Coleta"
          )}
        </button>
      </form>
    </div>
  );
};

export default PickupForm;