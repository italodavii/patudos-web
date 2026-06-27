import { Card, Placeholder, Col } from 'react-bootstrap';

const PetSkeleton = () => (
  <Col xs={12} sm={6} lg={4} xl={3} className="mb-4">
    <Card className="border-0 shadow-sm h-100">
      {/* Placeholder da Imagem */}
      <Placeholder as="div" animation="glow">
        <Placeholder xs={12} style={{ height: '250px', backgroundColor: '#e9ecef' }} className="rounded-top" />
      </Placeholder>
      <Card.Body>
        <Placeholder as={Card.Title} animation="glow">
          <Placeholder xs={6} />
        </Placeholder>
        <Placeholder as={Card.Text} animation="glow">
          <Placeholder xs={8} /> <Placeholder xs={4} />
          <Placeholder xs={6} />
        </Placeholder>
      </Card.Body>
    </Card>
  </Col>
);

export default PetSkeleton;