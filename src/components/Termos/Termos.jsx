import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom'; // Se estiver usando react-router
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';

const Termos = () => {
  return (
    <>
      <Navbar />

      <main className="bg-white py-5">
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col lg={8}>
            
              {/* Link de Volta */}
              <div className='row'>
                <Link to="/home" className="text-decoration-none text-primary fw-bold mb-4 d-inline-block">
                  <i className="fas fa-arrow-left me-2"></i> Voltar para o site
                </Link>
              </div>

              <div className="coll text-center">
                <h1 className="fw-bold mb-4" style={{ borderBottom: '3px solid var(--primary-color)', display: 'inline-block' }}>
                  Termos e Privacidade
                </h1>
              </div>

              <div className="mt-4">
                <section className="mb-5">
                  <h2 className="h4 fw-bold text-dark mb-3">1. Termos de Uso</h2>
                  <p className="text-secondary">
                    Ao acessar o site <strong>Patudos da Rua</strong>, você concorda em utilizar este espaço apenas para fins lícitos, como consulta de animais para adoção e informações sobre a ONG.
                  </p>
                  <ul className="text-secondary">
                    <li className="mb-2">As fotos e textos dos pets são de propriedade da ONG e não podem ser usados para fins comerciais.</li>
                    <li className="mb-2">O painel administrativo é de uso exclusivo de voluntários autorizados.</li>
                    <li className="mb-2">Tentativas de invasão ou mau uso do sistema serão reportadas às autoridades competentes.</li>
                  </ul>
                </section>

                <section className="mb-5">
                  <h2 className="h4 fw-bold text-dark mb-3">2. Política de Privacidade</h2>
                  <p className="text-secondary">
                    Sua privacidade é importante para nós. Coletamos apenas as informações estritamente necessárias:
                  </p>
                  <ul className="text-secondary">
                    <li className="mb-2"><strong>Dados de Acesso:</strong> Se você for um voluntário, seu e-mail e senha são usados apenas para autenticação.</li>
                    <li className="mb-2"><strong>Imagens:</strong> As fotos enviadas ao cadastro de pets são armazenadas de forma segura e usadas apenas para divulgação no próprio site.</li>
                    <li className="mb-2"><strong>Segurança:</strong> Não compartilhamos, vendemos ou alugamos seus dados para terceiros.</li>
                  </ul>
                </section>

                <section className="mb-5">
                  <h2 className="h4 fw-bold text-dark mb-3">3. LGPD e Contato</h2>
                  <p className="text-secondary">
                    Em conformidade com a Lei Geral de Proteção de Dados (LGPD), você tem o direito de solicitar a exclusão de qualquer dado pessoal seu de nossa base. Para isso, entre em contato através do e-mail <strong>contato@patudosdarua.com.br</strong>.
                  </p>
                </section>

                <footer className="mt-5 pt-4 border-top">
                  <p className="text-muted small">Última atualização: Março de 2026.</p>
                </footer>
              </div>
            </Col>
          </Row>
        </Container>
      </main>

      <Footer />
    </>
  );
};

export default Termos;