import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, Button, Spinner, Badge } from "react-bootstrap";
import Navbar from "../../components/Layout/Navbar";
import Footer from "../../components/Layout/Footer";
import { useAuth } from "../../context/AuthContext";
import AlterarEmailPerfil from "../../components/Auth/AlterarEmailPerfil";
import { getFavoritos } from "../../services/favoritoService";
import { getMinhasIntencoes } from "../../services/intencaoService";
import { ESTADOS_BR } from "../../utils/estados";
import { showSuccess, showError } from "../../utils/swalHelper";

const STATUS_INTENCAO = {
  PENDENTE: { label: "Em análise", bg: "warning", text: "dark" },
  APROVADA: { label: "Aprovada", bg: "success", text: "white" },
  RECUSADA: { label: "Não aprovada", bg: "secondary", text: "white" },
};

const dataBR = (iso) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—");

const membroDesde = (criadoEm) => {
  if (!criadoEm) return "—";
  const d = new Date(criadoEm);
  const txt = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
};

const SectionCard = ({ icon, title, subtitle, children }) => (
  <Card className="border-0 shadow-sm rounded-4 mb-4">
    <Card.Body className="p-4">
      <div className="d-flex align-items-center gap-2 mb-3">
        <i className={`fas ${icon}`} style={{ color: "var(--primary-color)" }}></i>
        <h5 className="fw-bold mb-0" style={{ color: "var(--text-color)" }}>{title}</h5>
      </div>
      {subtitle && <p className="text-muted small mb-3">{subtitle}</p>}
      {children}
    </Card.Body>
  </Card>
);

const Perfil = () => {
  const { user, updateProfile, toggleFavorito, emailVerificado, verificarEmail, reenviarCodigo } = useAuth();
  const [favoritos, setFavoritos] = useState(null); // null = carregando
  const [intencoes, setIntencoes] = useState(null); // null = carregando

  // Verificação de e-mail
  const [codigo, setCodigo] = useState("");
  const [verificando, setVerificando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const handleVerificar = async (e) => {
    e.preventDefault();
    setVerificando(true);
    try {
      await verificarEmail(codigo.trim());
      setCodigo("");
      showSuccess("E-mail verificado!", "Tudo certo, obrigado 🐾");
    } catch (err) {
      showError("Não foi possível verificar", err.message);
    } finally {
      setVerificando(false);
    }
  };

  const handleReenviar = async () => {
    setReenviando(true);
    try {
      await reenviarCodigo();
      showSuccess("Código reenviado", "Confira sua caixa de entrada.");
    } catch (err) {
      showError("Não foi possível reenviar", err.message);
    } finally {
      setReenviando(false);
    }
  };


  useEffect(() => {
    getFavoritos()
      .then(setFavoritos)
      .catch(() => setFavoritos([]));
    getMinhasIntencoes()
      .then(setIntencoes)
      .catch(() => setIntencoes([]));
  }, []);

  const removerFavorito = async (petId) => {
    try {
      await toggleFavorito(petId);
      setFavoritos((lista) => lista.filter((p) => p.id !== petId));
    } catch (err) {
      showError("Não foi possível remover", err.message);
    }
  };

  const [form, setForm] = useState({
    nomeCompleto: user?.nomeCompleto || "",
    telefone: user?.telefone || "",
    cidade: user?.cidade || "",
    estado: user?.estado || "",
    logradouro: user?.logradouro || "",
    numero: user?.numero || "",
    complemento: user?.complemento || "",
    bairro: user?.bairro || "",
    cep: user?.cep || "",
  });
  const [salvando, setSalvando] = useState(false);
  const [salvandoEmails, setSalvandoEmails] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const salvarDados = async (e) => {
    e.preventDefault();
    setSalvando(true);
    try {
      await updateProfile(form);
      showSuccess("Dados atualizados!");
    } catch (err) {
      showError("Não foi possível salvar", err.message);
    } finally {
      setSalvando(false);
    }
  };

  const toggleEmails = async (e) => {
    const receberEmails = e.target.checked;
    setSalvandoEmails(true);
    try {
      await updateProfile({ receberEmails });
    } catch (err) {
      showError("Não foi possível salvar a preferência", err.message);
    } finally {
      setSalvandoEmails(false);
    }
  };

  if (!user) return null;
  const primeiroNome = user.nomeCompleto?.split(" ")[0];

  return (
    <>
      <Navbar />
      <main style={{ backgroundColor: "var(--background-color)" }}>
        <Container className="py-5">
          <div className="mb-4">
            <h2 className="fw-bold mb-1" style={{ color: "var(--text-color)" }}>Olá, {primeiroNome}!</h2>
            <p className="text-muted mb-0">
              <i className="fas fa-calendar-day me-2" style={{ color: "var(--secondary-color)" }}></i>
              Membro desde {membroDesde(user.criadoEm)}
            </p>
          </div>

          {/* Banner de verificação de e-mail */}
          {!emailVerificado && (
            <Card className="border-0 shadow-sm rounded-4 mb-4" style={{ backgroundColor: "#fff3cd", border: "1px solid #ffe69c" }}>
              <Card.Body className="p-4">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <i className="fas fa-envelope-circle-check" style={{ color: "#997404" }}></i>
                  <h6 className="fw-bold mb-0" style={{ color: "#664d03" }}>Confirme seu e-mail</h6>
                </div>
                <p className="small mb-3" style={{ color: "#664d03" }}>
                  Enviamos um código de 6 dígitos para <strong>{user.email}</strong>. Confirme para liberar o envio de intenções de adoção.
                  {" "}E-mail errado? Edite em "Meus Dados" abaixo.
                </p>
                <Form onSubmit={handleVerificar} className="d-flex flex-wrap align-items-center gap-2">
                  <Form.Control
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    inputMode="numeric"
                    style={{ maxWidth: 140, letterSpacing: "0.3em", textAlign: "center", fontWeight: 600 }}
                  />
                  <Button type="submit" disabled={verificando || codigo.length < 6} className="fw-bold text-white" style={{ backgroundColor: "var(--primary-color)", border: "none" }}>
                    {verificando ? <Spinner size="sm" animation="border" /> : "Verificar"}
                  </Button>
                  <Button type="button" variant="link" className="text-decoration-none fw-semibold" style={{ color: "#664d03" }} onClick={handleReenviar} disabled={reenviando}>
                    {reenviando ? "Reenviando..." : "Reenviar código"}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          )}

          <Row>
            <Col lg={7}>
              {/* 1. Meus Dados */}
              <SectionCard icon="fa-id-card" title="Meus Dados" subtitle="Mantenha seus dados atualizados. O endereço é usado pela ONG na adoção.">
                <Form onSubmit={salvarDados}>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Label className="small fw-bold text-muted">Nome completo</Form.Label>
                      <Form.Control name="nomeCompleto" value={form.nomeCompleto} onChange={onChange} />
                    </Col>
                    <Col md={6}>
                      <AlterarEmailPerfil />
                    </Col>
                    <Col md={6}>
                      <Form.Label className="small fw-bold text-muted">Telefone</Form.Label>
                      <Form.Control name="telefone" value={form.telefone} onChange={onChange} />
                    </Col>
                    <Col md={8}>
                      <Form.Label className="small fw-bold text-muted">Logradouro</Form.Label>
                      <Form.Control name="logradouro" value={form.logradouro} onChange={onChange} placeholder="Rua / Avenida" />
                    </Col>
                    <Col md={4}>
                      <Form.Label className="small fw-bold text-muted">Número</Form.Label>
                      <Form.Control name="numero" value={form.numero} onChange={onChange} />
                    </Col>
                    <Col md={6}>
                      <Form.Label className="small fw-bold text-muted">Complemento</Form.Label>
                      <Form.Control name="complemento" value={form.complemento} onChange={onChange} placeholder="Apto, bloco, casa..." />
                    </Col>
                    <Col md={6}>
                      <Form.Label className="small fw-bold text-muted">Bairro</Form.Label>
                      <Form.Control name="bairro" value={form.bairro} onChange={onChange} />
                    </Col>
                    <Col md={6}>
                      <Form.Label className="small fw-bold text-muted">Cidade</Form.Label>
                      <Form.Control name="cidade" value={form.cidade} onChange={onChange} placeholder="Joinville" />
                    </Col>
                    <Col md={3}>
                      <Form.Label className="small fw-bold text-muted">Estado</Form.Label>
                      <Form.Select name="estado" value={form.estado} onChange={onChange}>
                        <option value="">UF</option>
                        {ESTADOS_BR.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
                      </Form.Select>
                    </Col>
                    <Col md={3}>
                      <Form.Label className="small fw-bold text-muted">CEP</Form.Label>
                      <Form.Control name="cep" value={form.cep} onChange={onChange} />
                    </Col>
                  </Row>
                  <Button type="submit" disabled={salvando} className="mt-4 fw-bold text-white px-4" style={{ backgroundColor: "var(--primary-color)", border: "none" }}>
                    {salvando ? <Spinner size="sm" animation="border" /> : <><i className="fas fa-save me-2"></i>Salvar</>}
                  </Button>
                </Form>
              </SectionCard>

              {/* 4. Configurações */}
              <SectionCard icon="fa-gear" title="Configurações">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <div className="fw-semibold" style={{ color: "var(--text-color)" }}>Novidades por e-mail</div>
                    <div className="text-muted small">Receba avisos de novos pets e eventos da ONG.</div>
                  </div>
                  <Form.Check type="switch" id="switch-emails" checked={!!user.receberEmails} onChange={toggleEmails} disabled={salvandoEmails} />
                </div>
              </SectionCard>
            </Col>

            <Col lg={5}>
              {/* 2. Pets Favoritos */}
              <SectionCard icon="fa-heart" title="Pets Favoritos">
                {favoritos === null ? (
                  <div className="text-center py-4">
                    <Spinner size="sm" animation="border" style={{ color: "var(--primary-color)" }} />
                  </div>
                ) : favoritos.length === 0 ? (
                  <div className="text-center text-muted py-4">
                    <i className="far fa-heart fa-2x opacity-50 mb-2 d-block"></i>
                    <span className="small">Toque no coração dos pets pelo site para salvá-los aqui.</span>
                  </div>
                ) : (
                  favoritos.map((p) => (
                    <div key={p.id} className="d-flex align-items-center gap-3 mb-3">
                      <img
                        src={p.urlFoto}
                        alt={p.nome}
                        style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 12 }}
                      />
                      <div className="flex-grow-1">
                        <div className="fw-semibold" style={{ color: "var(--text-color)" }}>
                          {p.nome}
                          {p.status === "adotado" && (
                            <span className="badge ms-2" style={{ backgroundColor: "var(--secondary-color)" }}>Adotado</span>
                          )}
                        </div>
                        <div className="text-muted small">{p.especie} • {p.genero} • {p.idade}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm border-0"
                        onClick={() => removerFavorito(p.id)}
                        title="Remover dos favoritos"
                        aria-label={`Remover ${p.nome} dos favoritos`}
                      >
                        <i className="fas fa-heart" style={{ color: "var(--primary-color)" }}></i>
                      </button>
                    </div>
                  ))
                )}
              </SectionCard>

              {/* 3. Minhas Intenções de Adoção (somente leitura) */}
              <SectionCard icon="fa-file-signature" title="Minhas Intenções de Adoção" subtitle="Acompanhe o andamento das suas solicitações.">
                {intencoes === null ? (
                  <div className="text-center py-4">
                    <Spinner size="sm" animation="border" style={{ color: "var(--primary-color)" }} />
                  </div>
                ) : intencoes.length === 0 ? (
                  <div className="text-center text-muted py-4">
                    <i className="fas fa-file-circle-question fa-2x opacity-50 mb-2 d-block"></i>
                    <span className="small">Você ainda não enviou nenhuma intenção de adoção.</span>
                  </div>
                ) : (
                  intencoes.map((i) => {
                    const meta = STATUS_INTENCAO[i.status] || STATUS_INTENCAO.PENDENTE;
                    return (
                      <div key={i.id} className="d-flex align-items-center gap-3 mb-3">
                        {i.petUrlFoto && (
                          <img src={i.petUrlFoto} alt={i.petNome} style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 12 }} />
                        )}
                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                          <div className="fw-semibold text-truncate" style={{ color: "var(--text-color)" }}>{i.petNome}</div>
                          <div className="text-muted small">Enviada em {dataBR(i.criadoEm)}</div>
                        </div>
                        <Badge bg={meta.bg} text={meta.text}>{meta.label}</Badge>
                      </div>
                    );
                  })
                )}
              </SectionCard>

              {/* 4. Meu Pet Adotado */}
              <SectionCard icon="fa-paw" title="Meu Pet Adotado">
                <div className="text-center text-muted py-4">
                  <i className="fas fa-house-chimney-window fa-2x opacity-50 mb-2 d-block"></i>
                  <span className="small">Quando você adotar oficialmente pela ONG, seu novo amigo aparece aqui.</span>
                </div>
              </SectionCard>
            </Col>
          </Row>
        </Container>
      </main>
      <Footer />
    </>
  );
};

export default Perfil;
