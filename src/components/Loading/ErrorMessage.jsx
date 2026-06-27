import { Button } from 'react-bootstrap';

const ErrorMessage = ({ mensagem, retry }) => (
  <div className="text-center w-100" style={{ margin: "200px 0" }}>
    <div className="mb-3">
      <i className="fas fa-exclamation-circle fa-3x text-muted"></i>
    </div>
    <h5 className="text-dark fw-bold">{mensagem || "Ops! Algo deu errado."}</h5>
    <p className="text-muted">Não conseguimos conectar com nossos servidores.</p>
    {retry && (
      <Button variant="primary" onClick={retry} className="rounded-pill px-4">
        Tentar novamente
      </Button>
    )}
  </div>
);

export default ErrorMessage;