import React, { useState } from "react";
import confetti from "canvas-confetti";

const VolunteerForm = () => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [days, setDays] = useState([]);
  const [motivation, setMotivation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCheckboxChange = (day) => {
    if (days.includes(day)) {
      setDays(days.filter((d) => d !== day));
    } else {
      setDays([...days, day]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !area) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#F4A100", "#FF4D4F", "#36CFC9", "#73D13D"]
      });
    }, 1200);
  };

  if (submitted) {
    return (
      <div className="text-center py-5 d-flex flex-column align-items-center">
        <div className="bg-success-subtle text-success rounded-circle d-flex align-items-center justify-content-center mb-4" style={{ width: "80px", height: "80px" }}>
          <i className="fas fa-circle-check fa-2x"></i>
        </div>
        <h3 className="fw-bold text-dark mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
          Inscrição Recebida!
        </h3>
        <p className="text-muted mb-4" style={{ fontFamily: "'Inter', sans-serif", maxWidth: "28rem" }}>
          Obrigado por se candidatar, <strong>{name}</strong>! Em breve nossa equipe entrará em contato via WhatsApp/E-mail.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="btn btn-warning fw-bold px-4 py-2"
        >
          Enviar Outra Resposta
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
      <div>
        <label className="form-label fw-bold text-dark small mb-2">
          Nome Completo <span className="text-danger">*</span>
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
          <label className="form-label fw-bold text-dark small mb-2">
            E-mail <span className="text-danger">*</span>
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemplo@email.com"
            className="form-control py-2"
          />
        </div>
        <div className="col-12 col-md-6">
          <label className="form-label fw-bold text-dark small mb-2">
            WhatsApp / Celular <span className="text-danger">*</span>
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
        <label className="form-label fw-bold text-dark small mb-2">
          Área de Interesse Principal <span className="text-danger">*</span>
        </label>
        <select
          required
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="form-select py-2"
        >
          <option value="">Selecione uma área</option>
          <option value="Cuidado de Animais">Cuidado Direto de Animais (Banho, passeio, alimentação)</option>
          <option value="Lar Temporário">Lar Temporário (Hospedagem em casa)</option>
          <option value="Eventos e Feiras">Eventos, Feiras e Arrecadações</option>
          <option value="Transporte Solidário">Transporte Solidário (Carro próprio)</option>
          <option value="Divulgação e Redes">Mídias Sociais, Fotografia e Vídeos</option>
        </select>
      </div>

      <div>
        <label className="form-label fw-bold text-dark small mb-2">
          Disponibilidade (Dias da Semana)
        </label>
        <div className="row g-2">
          {["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"].map((day) => (
            <div key={day} className="col-6 col-sm-4 col-md-3">
              <label className="d-flex align-items-center gap-2 p-2 bg-light rounded border w-100" style={{ cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={days.includes(day)}
                  onChange={() => handleCheckboxChange(day)}
                  className="form-check-input mt-0"
                />
                <span className="small text-dark" style={{ fontFamily: "'Inter', sans-serif" }}>{day}</span>
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="form-label fw-bold text-dark small mb-2">
          Por que você quer ser voluntário da Patudos da Rua?
        </label>
        <textarea
          rows={4}
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Fale um pouco sobre você..."
          className="form-control"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn btn-warning py-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
      >
        {loading ? (
          <>
            <div className="spinner-border spinner-border-sm text-light" role="status" />
            Enviando inscrição...
          </>
        ) : (
          "Enviar Formulário de Candidatura"
        )}
      </button>
    </form>
  );
};

export default VolunteerForm;