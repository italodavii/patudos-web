import React from 'react';
import { Card, Row, Col, Button } from 'react-bootstrap';

const OfficialChannel = () => {
  return (
    <section className="my-5">
      <Card className="bg-dark text-white border-0 shadow-lg rounded-4 overflow-hidden">
        <Card.Body className="p-4 p-md-5">
          <Row className="align-items-center">
            {/* Logo da PCSC com filtro para ficar branca */}
            <Col lg={2} className="text-center mb-4 mb-lg-0">
              <img 
                src="https://pc.sc.gov.br/wp-content/uploads/2021/04/logo-pcsc.png" 
                alt="Polícia Civil de Santa Catarina" 
                className="img-fluid"
                style={{ 
                  maxHeight: '90px', 
                  filter: 'brightness(0) invert(1)',
                  opacity: '0.9'
                }}
              />
            </Col>

            {/* Texto Informativo */}
            <Col lg={6} className="ps-lg-5">
              <h3 className="fw-bold mb-3">Delegacia Virtual de Santa Catarina</h3>
              <p className="lead fs-6 opacity-75 mb-0">
                Este é o canal oficial da Polícia Civil (PCSC) para registrar crimes de maus-tratos 
                contra animais. A denúncia gera um número de protocolo oficial, essencial para 
                que a investigação seja iniciada legalmente.
              </p>
            </Col>

            {/* Ação Principal */}
            <Col lg={4} className="text-lg-end mt-4 mt-lg-0">
              <Button 
                variant="primary" 
                size="lg" 
                href="https://delegaciavirtual.sc.gov.br/" 
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-pill px-5 py-3 fw-bold shadow-sm"
              >
                Registrar Denúncia <i className="fas fa-external-link-alt ms-2 small"></i>
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {/* Nota de rodapé do card para passar credibilidade */}
      <div className="text-center mt-3">
        <small className="text-muted">
          <i className="fas fa-info-circle me-2"></i>
          O registro online possui a mesma validade que um boletim feito presencialmente.
        </small>
      </div>
    </section>
  );
};

export default OfficialChannel;