import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import Navbar from "../../components/Layout/Navbar";
import Footer from "../../components/Layout/Footer";
import { useAuth } from "../../context/AuthContext";
import { getPetById } from "../../services/petService";
import { criarIntencao } from "../../services/intencaoService";
import { OPCOES } from "../../utils/intencaoOptions";
import { ESTADOS_BR } from "../../utils/estados";
import {
  TERMO_TITULO,
  TERMO_INTRO,
  TERMO_CLAUSULAS,
  TERMO_FECHO,
} from "../../utils/termoAdocao";
import { showSuccess, showError, showWarning } from "../../utils/swalHelper";

// Grupo de escolha única (NÃO vem pré-selecionado — o usuário escolhe).
const Escolha = ({ campo, valor, onChange }) => (
  <div className="d-flex flex-wrap gap-2">
    {OPCOES[campo].map((o) => {
      const ativo = valor === o.code;
      return (
        <button
          key={o.code}
          type="button"
          onClick={() => onChange(campo, o.code)}
          className="btn btn-sm rounded-lg px-3"
          style={{
            border: `1.5px solid ${ativo ? "var(--primary-color)" : "#ccc"}`,
            backgroundColor: ativo ? "var(--primary-color)" : "transparent",
            color: ativo ? "#fff" : "var(--text-color)",
            fontWeight: ativo ? 600 : 400,
          }}
          aria-pressed={ativo}
        >
          {o.label}
        </button>
      );
    })}
  </div>
);

const Pergunta = ({ titulo, children }) => (
  <div className="mb-4">
    <Form.Label className="fw-semibold mb-2" style={{ color: "var(--text-color)" }}>{titulo}</Form.Label>
    {children}
  </div>
);

const VAZIO = {
  logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", cep: "",
  tipoResidencia: "", imovelSeguro: "", tipoPosse: "", alugadoAutorizaPets: "",
  tempoSozinho: "", outrosAnimais: "", animaisVacinadosCastrados: "",
  familiaDeAcordo: "", planoViagemMudanca: "", planoComportamento: "", mensagem: "",
};

const QueroAdotar = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, emailVerificado } = useAuth();

  // Ação sensível: e-mail não verificado é redirecionado ao perfil para confirmar.
  useEffect(() => {
    if (user && !isAdmin && !emailVerificado) {
      showWarning("Confirme seu e-mail", "Verifique seu e-mail no perfil para enviar uma intenção de adoção.");
      navigate("/perfil");
    }
  }, [user, isAdmin, emailVerificado, navigate]);

  const [pet, setPet] = useState(location.state?.pet || null);
  const [loadingPet, setLoadingPet] = useState(!location.state?.pet);
  const [enviando, setEnviando] = useState(false);
  const [termoAceito, setTermoAceito] = useState(false);
  const [form, setForm] = useState({
    ...VAZIO,
    // Endereço pré-preenchido com o do perfil (se houver) — campos de triagem ficam vazios.
    logradouro: user?.logradouro || "",
    numero: user?.numero || "",
    complemento: user?.complemento || "",
    bairro: user?.bairro || "",
    cidade: user?.cidade || "",
    estado: user?.estado || "",
    cep: user?.cep || "",
  });

  useEffect(() => {
    if (pet) return;
    getPetById(id)
      .then(setPet)
      .catch(() => setPet(null))
      .finally(() => setLoadingPet(false));
  }, [id, pet]);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const onInput = (e) => set(e.target.name, e.target.value);

  const mostraAutorizacao = form.tipoPosse === "ALUGADO";
  const mostraVacinas = form.outrosAnimais && form.outrosAnimais !== "NENHUM";

  // Botão habilita só com termo aceito E todas as obrigatórias respondidas.
  const podeEnviar = useMemo(() => {
    if (!termoAceito) return false;
    const obrigatorios = [
      "logradouro", "numero", "bairro", "cidade", "estado", "cep",
      "tipoResidencia", "imovelSeguro", "tipoPosse", "tempoSozinho",
      "outrosAnimais", "familiaDeAcordo", "planoViagemMudanca", "planoComportamento",
    ];
    if (obrigatorios.some((c) => !String(form[c]).trim())) return false;
    if (mostraAutorizacao && !form.alugadoAutorizaPets) return false;
    if (mostraVacinas && !form.animaisVacinadosCastrados) return false;
    return true;
  }, [termoAceito, form, mostraAutorizacao, mostraVacinas]);

  const enviar = async () => {
    if (!podeEnviar) return;
    setEnviando(true);
    try {
      await criarIntencao({
        petId: Number(id),
        termoAceito: true,
        mensagem: form.mensagem,
        logradouro: form.logradouro, numero: form.numero, complemento: form.complemento,
        bairro: form.bairro, cidade: form.cidade, estado: form.estado, cep: form.cep,
        tipoResidencia: form.tipoResidencia,
        imovelSeguro: form.imovelSeguro,
        tipoPosse: form.tipoPosse,
        alugadoAutorizaPets: mostraAutorizacao ? form.alugadoAutorizaPets : null,
        tempoSozinho: form.tempoSozinho,
        outrosAnimais: form.outrosAnimais,
        animaisVacinadosCastrados: mostraVacinas ? form.animaisVacinadosCastrados : null,
        familiaDeAcordo: form.familiaDeAcordo,
        planoViagemMudanca: form.planoViagemMudanca,
        planoComportamento: form.planoComportamento,
      });
      showSuccess("Intenção enviada!", "A ONG vai analisar e entrar em contato.");
      navigate("/perfil");
    } catch (err) {
      showError("Não foi possível enviar", err.message);
    } finally {
      setEnviando(false);
    }
  };

  // Conta admin não interage com o site (apenas gerencia) — bloqueia esta tela.
  if (isAdmin) {
    return (
      <>
        <Navbar />
        <Container className="py-5 text-center">
          <i className="fas fa-user-shield fa-3x text-muted opacity-50 mb-3 d-block"></i>
          <h5 className="fw-bold text-muted">Você está em uma conta de Administrador</h5>
          <p className="text-muted">Contas de administrador não acessam o fluxo de adoção.</p>
          <Button variant="outline-secondary" className="mt-2" onClick={() => navigate("/admin")}>Ir para o painel</Button>
        </Container>
        <Footer />
      </>
    );
  }

  if (loadingPet) {
    return (
      <>
        <Navbar />
        <div className="text-center py-5"><Spinner animation="border" style={{ color: "var(--primary-color)" }} /></div>
        <Footer />
      </>
    );
  }

  if (!pet) {
    return (
      <>
        <Navbar />
        <Container className="py-5 text-center">
          <i className="fas fa-paw fa-3x text-muted opacity-50 mb-3 d-block"></i>
          <h5 className="fw-bold text-muted">Pet não encontrado ou indisponível</h5>
          <Button variant="outline-secondary" className="mt-3" onClick={() => navigate("/catalogo")}>Voltar ao catálogo</Button>
        </Container>
        <Footer />
      </>
    );
  }

  const foto = pet.urlFoto || pet.url_foto || pet.foto;

  return (
    <>
      <Navbar />
      <main style={{ backgroundColor: "var(--background-color)" }}>
        <Container className="py-4" style={{ maxWidth: 820 }}>
          <h2 className="fw-bold mb-1" style={{ color: "var(--text-color)" }}>Intenção de Adoção</h2>
          <p className="text-muted">Preencha com sinceridade — é a nossa forma de garantir o melhor lar para cada patudo.</p>

          {/* Identificação do pet */}
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="d-flex align-items-center gap-3 p-3">
              {foto && <img src={foto} alt={pet.nome} style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 14 }} />}
              <div>
                <div className="fw-bold" style={{ color: "var(--text-color)" }}>{pet.nome}</div>
                <div className="text-muted small text-capitalize">{pet.especie} • {pet.genero} • {pet.idade}</div>
              </div>
            </Card.Body>
          </Card>

          {/* BLOCO 1 — Termo */}
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="p-4">
              <h5 className="fw-bold mb-3" style={{ color: "var(--text-color)" }}>
                <i className="fas fa-file-signature me-2" style={{ color: "var(--primary-color)" }}></i>1. Termo de Responsabilidade
              </h5>
              <div
                className="border rounded-3 p-3 mb-3 bg-body-tertiary text-body"
                style={{ maxHeight: 240, overflowY: "auto", fontSize: "0.9rem" }}
              >
                <div className="fw-bold mb-2">{TERMO_TITULO}</div>
                <p className="mb-2">{TERMO_INTRO}</p>
                <ol className="ps-3 mb-2">
                  {TERMO_CLAUSULAS.map((c, idx) => (
                    <li key={idx} className="mb-2"><strong>{c.titulo}</strong> {c.texto}</li>
                  ))}
                </ol>
                <p className="mb-0">{TERMO_FECHO}</p>
              </div>
              <Form.Check
                type="checkbox"
                id="termo-aceito"
                checked={termoAceito}
                onChange={(e) => setTermoAceito(e.target.checked)}
                label={<span className="fw-semibold">Li e concordo com o Termo de Responsabilidade.</span>}
              />
            </Card.Body>
          </Card>

          {/* BLOCO 2 — Entrevista */}
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="p-4">
              <h5 className="fw-bold mb-3" style={{ color: "var(--text-color)" }}>
                <i className="fas fa-clipboard-list me-2" style={{ color: "var(--primary-color)" }}></i>2. Entrevista de Triagem
              </h5>
              <p className="text-muted small mb-4">Todas as perguntas abaixo são obrigatórias.</p>

              {/* Endereço */}
              <div className="mb-4">
                <div className="fw-bold mb-2" style={{ color: "var(--text-color)" }}>Endereço (para a visita domiciliar)</div>
                <Row className="g-3">
                  <Col md={8}><Form.Label className="small fw-bold text-muted">Logradouro</Form.Label><Form.Control name="logradouro" value={form.logradouro} onChange={onInput} placeholder="Rua / Avenida" /></Col>
                  <Col md={4}><Form.Label className="small fw-bold text-muted">Número</Form.Label><Form.Control name="numero" value={form.numero} onChange={onInput} /></Col>
                  <Col md={6}><Form.Label className="small fw-bold text-muted">Complemento <span className="text-muted fw-normal">(opcional)</span></Form.Label><Form.Control name="complemento" value={form.complemento} onChange={onInput} placeholder="Apto, bloco, casa..." /></Col>
                  <Col md={6}><Form.Label className="small fw-bold text-muted">Bairro</Form.Label><Form.Control name="bairro" value={form.bairro} onChange={onInput} /></Col>
                  <Col md={6}><Form.Label className="small fw-bold text-muted">Cidade</Form.Label><Form.Control name="cidade" value={form.cidade} onChange={onInput} placeholder="Joinville" /></Col>
                  <Col md={3}>
                    <Form.Label className="small fw-bold text-muted">Estado</Form.Label>
                    <Form.Select name="estado" value={form.estado} onChange={onInput}>
                      <option value="">UF</option>
                      {ESTADOS_BR.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
                    </Form.Select>
                  </Col>
                  <Col md={3}><Form.Label className="small fw-bold text-muted">CEP</Form.Label><Form.Control name="cep" value={form.cep} onChange={onInput} /></Col>
                </Row>
              </div>

              <hr className="my-4" />
              <div className="fw-bold mb-3" style={{ color: "var(--secondary-color)" }}>A. Estrutura do lar e rotina</div>
              <Pergunta titulo="Tipo de residência"><Escolha campo="tipoResidencia" valor={form.tipoResidencia} onChange={set} /></Pergunta>
              <Pergunta titulo="O imóvel é seguro (telas nas janelas/sacadas ou muros altos sem rota de fuga)?"><Escolha campo="imovelSeguro" valor={form.imovelSeguro} onChange={set} /></Pergunta>
              <Pergunta titulo="Posse do imóvel"><Escolha campo="tipoPosse" valor={form.tipoPosse} onChange={set} /></Pergunta>
              {mostraAutorizacao && (
                <Pergunta titulo="O proprietário autoriza animais?"><Escolha campo="alugadoAutorizaPets" valor={form.alugadoAutorizaPets} onChange={set} /></Pergunta>
              )}
              <Pergunta titulo="Quanto tempo o pet ficaria sozinho por dia?"><Escolha campo="tempoSozinho" valor={form.tempoSozinho} onChange={set} /></Pergunta>

              <hr className="my-4" />
              <div className="fw-bold mb-3" style={{ color: "var(--secondary-color)" }}>B. Histórico com pets</div>
              <Pergunta titulo="Já possui outros animais?"><Escolha campo="outrosAnimais" valor={form.outrosAnimais} onChange={set} /></Pergunta>
              {mostraVacinas && (
                <Pergunta titulo="São/eram vacinados e castrados?"><Escolha campo="animaisVacinadosCastrados" valor={form.animaisVacinadosCastrados} onChange={set} /></Pergunta>
              )}
              <Pergunta titulo="Todos em casa concordam com o novo pet?"><Escolha campo="familiaDeAcordo" valor={form.familiaDeAcordo} onChange={set} /></Pergunta>

              <hr className="my-4" />
              <div className="fw-bold mb-3" style={{ color: "var(--secondary-color)" }}>C. Planejamento de futuro</div>
              <Pergunta titulo="O que acontece com o pet em viagens ou mudança de cidade/estado?">
                <Form.Control as="textarea" rows={2} name="planoViagemMudanca" value={form.planoViagemMudanca} onChange={onInput} />
              </Pergunta>
              <Pergunta titulo="Em problemas de comportamento na adaptação (morder móvel, urinar em local errado), como pretende lidar?">
                <Form.Control as="textarea" rows={2} name="planoComportamento" value={form.planoComportamento} onChange={onInput} />
              </Pergunta>

              <hr className="my-4" />
              <Pergunta titulo="Por que quer adotar este pet? (opcional)">
                <Form.Control as="textarea" rows={2} name="mensagem" value={form.mensagem} onChange={onInput} placeholder="Conte um pouco para a equipe — esse campo não é obrigatório." />
              </Pergunta>
            </Card.Body>
          </Card>

          {/* BLOCO 3 — Envio */}
          <div className="d-flex justify-content-end gap-2 mb-5">
            <Button variant="outline-secondary" className="rounded-pill px-4" onClick={() => navigate(-1)} disabled={enviando}>Cancelar</Button>
            <Button
              className="rounded-pill px-4 fw-bold text-white"
              style={{ backgroundColor: "var(--primary-color)", border: "none", opacity: podeEnviar ? 1 : 0.5 }}
              onClick={enviar}
              disabled={!podeEnviar || enviando}
            >
              {enviando ? <Spinner size="sm" animation="border" /> : <><i className="fas fa-paper-plane me-2"></i>Enviar Intenção</>}
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
};

export default QueroAdotar;
