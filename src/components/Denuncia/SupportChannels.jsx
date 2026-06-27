import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

const SupportChannels = () => {
  const canais = [
    {
      titulo: 'Disque Denúncia 181',
      descricao: 'Canal anônimo da Polícia Civil para informações sobre crimes em andamento ou paradeiro de infratores.',
      icone: 'fa-shield-halved'
    },
    {
      titulo: 'Ministério Público (MPSC)',
      descricao: 'Indicado para denúncias de descaso continuado, crimes ambientais graves ou omissão de órgãos públicos.',
      icone: 'fa-scale-balanced'
    },
    {
      titulo: 'IBAMA',
      descricao: 'Linha direta (0800 061 8080) para denúncias específicas envolvendo animais silvestres e tráfico de fauna.',
      icone: 'fa-leaf'
    }
  ];

  return (
    <Row className="g-4">
      {canais.map((canal, index) => (
        <Col lg={4} key={index}>
          <Card className="h-100 border-light shadow-sm border-0 bg-light bg-opacity-50">
            <Card.Body className="p-4">
              <div className="d-flex align-items-start">
                <div className="text-muted mb-3 me-3">
                  <i className={`fa-solid ${canal.icone} fa-xl opacity-50`}></i>
                </div>
                <div>
                  <h6 className="fw-bold text-dark mb-2">{canal.titulo}</h6>
                  <p className="text-muted small mb-0 lh-base">
                    {canal.descricao}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default SupportChannels;