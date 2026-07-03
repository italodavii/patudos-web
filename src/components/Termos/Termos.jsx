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
              <div className='row '>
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
                    Ao acessar o site <strong>Patudos da Rua</strong>, você concorda em utilizar este espaço apenas para fins lícitos, como consulta de animais para adoção, demonstração de interesse em adotar e informações sobre a ONG.
                  </p>
                  <ul className="text-secondary">
                    <li className="mb-2"><strong>Contas de adotante:</strong> qualquer pessoa pode criar uma conta gratuita para favoritar pets e enviar intenções de adoção. Você é responsável por manter a confidencialidade da sua senha.</li>
                    <li className="mb-2">As fotos e textos dos pets são de propriedade da ONG e não podem ser usados para fins comerciais.</li>
                    <li className="mb-2">O <strong>painel administrativo</strong> é de uso exclusivo da equipe autorizada da ONG, com finalidade unicamente de gerenciamento.</li>
                    <li className="mb-2">A intenção de adoção é uma <strong>solicitação sujeita à análise e aprovação</strong> da ONG; o envio não garante a adoção.</li>
                    <li className="mb-2">Tentativas de invasão ou mau uso do sistema serão reportadas às autoridades competentes.</li>
                  </ul>
                </section>

                <section className="mb-5">
                  <h2 className="h4 fw-bold text-dark mb-3">2. Política de Privacidade</h2>
                  <p className="text-secondary">
                    Sua privacidade é importante para nós. Coletamos apenas as informações necessárias para o processo de adoção responsável:
                  </p>
                  <ul className="text-secondary">
                    <li className="mb-2"><strong>Cadastro:</strong> nome, e-mail e telefone para identificação e contato; a senha é armazenada de forma criptografada (hash) e nunca é exibida.</li>
                    <li className="mb-2"><strong>Perfil e intenção de adoção:</strong> endereço (logradouro, número, complemento, bairro, cidade, estado e CEP) e as respostas do questionário de triagem, usados exclusivamente para avaliar a adoção e, se aprovada, agendar a visita domiciliar.</li>
                    <li className="mb-2"><strong>Favoritos:</strong> os pets que você marca como favoritos ficam vinculados à sua conta apenas para sua conveniência.</li>
                    <li className="mb-2"><strong>Imagens:</strong> as fotos enviadas no cadastro de pets são armazenadas de forma segura e usadas apenas para divulgação no próprio site.</li>
                    <li className="mb-2"><strong>Segurança:</strong> não compartilhamos, vendemos ou alugamos seus dados para terceiros. Apenas a equipe administrativa da ONG acessa as fichas de intenção de adoção.</li>
                  </ul>
                </section>

                <section className="mb-5">
                  <h2 className="h4 fw-bold text-dark mb-3">3. LGPD e Contato</h2>
                  <p className="text-secondary">
                    Em conformidade com a Lei Geral de Proteção de Dados (LGPD), você tem o direito de acessar, corrigir ou solicitar a exclusão dos seus dados pessoais. Dados de perfil podem ser editados a qualquer momento na própria página de perfil. Para exclusão da conta ou outras solicitações, entre em contato pelo e-mail <strong>contato@patudosdarua.com.br</strong>.
                  </p>
                </section>

                <footer className="mt-5 pt-4 border-top">
                  <p className="text-muted small">Última atualização: Junho de 2026.</p>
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