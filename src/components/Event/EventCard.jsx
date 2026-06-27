import React from 'react';
import { Card, Button } from 'react-bootstrap';

const EventCard = ({ evento, onOpenModal }) => {
  if (!evento) return null;
  const { url_foto, title, date, horario, descricao } = evento;

  // Formatação simples da data (DD/MM/YYYY) e Hora
  const dataFormatada = date ? new Date(date + 'T00:00:00').toLocaleDateString('pt-BR') : '';
  const horaFormatada = horario || '09:00'; // Fallback caso não venha hora da API

  return (
    <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden hover-shadow transition">
      {/* Imagem do Evento com overlay suave */}
      <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
        <Card.Img
          variant="top"
          src={url_foto || 'https://via.placeholder.com/400x200'}
          alt={title}
          className="h-100 w-100 object-fit-cover"
        />
      </div>

      <Card.Body className="p-3 d-flex flex-column text-center">
        {/* Badge discreta */}
        <div className="mb-2">
          <span className="badge rounded-pill bg-light text-muted fw-normal border"
            style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>
            EVENTO AGENDADO
          </span>
        </div>

        {/* Título mais contido */}
        <Card.Title className="fw-bold mb-2 text-dark" style={{ fontSize: '1.1rem', lineHeight: '1.2' }}>
          {title}
        </Card.Title>

        {/* Info de Data e Hora simplificada */}
        <div className="d-flex justify-content-center align-items-center text-muted mb-3" style={{ fontSize: '0.85rem' }}>
          <i className="fa-regular fa-calendar me-1" style={{ color: '#00AEEF' }}></i>
          {dataFormatada}
          <span className="mx-2 text-silver opacity-50">|</span>
          <i className="fa-regular fa-clock me-1" style={{ color: '#00AEEF' }}></i>
          {horaFormatada}
        </div>

        {/* Botão sutil e elegante */}
        <div className="mt-auto">
          <Button
            variant="link"
            className="text-decoration-none fw-bold p-0"
            onClick={() => onOpenModal?.(evento)}
            style={{
              color: '#E8AC43',
              fontSize: '0.8rem',
              letterSpacing: '1px'
            }}
          >
            SAIBA MAIS <i className="fa-solid fa-chevron-right ms-1" style={{ fontSize: '0.7rem' }}></i>
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default EventCard;