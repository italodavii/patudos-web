import React, { useState } from 'react';
import EventCard from './EventCard';
import EventModal from './EventModal';
import { Row, Col } from 'react-bootstrap';

const EventSection = ({ eventos, loading }) => {
  const [selected, setSelected] = useState(null);
  return (
    <section className="py-5 bg-light rounded-4 shadow-sm my-4">
      <div className="container">
        <div className="d-flex align-items-center mb-4">
          <h4 className="fw-bold mb-0">Eventos e Anúncios</h4>
          <div className="ms-3 flex-grow-1" style={{ borderBottom: '1px solid var(--primary-color)' }}></div>
        </div>

        {!eventos || eventos.length === 0 ? (
          <div className="p-5 text-center border rounded-4 bg-light">
            <div className="mb-3 text-muted">
              <i className="fa-regular fa-calendar-xmark fa-3x"></i>
            </div>
            <h4 className="fw-bold text-dark">Nenhum evento agendado</h4>
            <p className="text-muted mx-auto" style={{ maxWidth: '500px' }}>
              No momento não temos eventos presenciais marcados, mas nossa equipe continua trabalhando a todo vapor nos resgates! 
            </p>
            
            <div className="mt-4 d-flex flex-column flex-sm-row justify-content-center gap-3">
              <a href="https://instagram.com/patudosdarua" target="_blank" rel="noreferrer" className="btn btn-outline-primary rounded-pill px-4">
                <i className="fab fa-instagram me-2"></i>Acompanhar no Instagram
              </a>
              <button className="btn btn-primary rounded-pill px-4">
                <i className="fas fa-handshake me-2"></i>Seja um Parceiro
              </button>
            </div>
          </div>
        ) : (
          <Row xs={1} md={3} className="g-4">
            {/* A home exibe no máximo 3 eventos (validação na renderização). */}
            {eventos.slice(0, 3).map(ev => (
              <Col key={ev.id}>
                <EventCard evento={ev} onOpenModal={setSelected} />
              </Col>
            ))}
          </Row>
        )}
      </div>
      <EventModal evento={selected} show={!!selected} onClose={() => setSelected(null)} />
    </section>
  );
};

export default EventSection;