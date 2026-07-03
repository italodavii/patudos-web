import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col, Card, Button, Badge, Spinner } from "react-bootstrap";
import AdminLayout from "../../components/Layout/AdminLayout";
import { getIntencoes, aprovarIntencao, recusarIntencao } from "../../services/intencaoService";
import { rotulo } from "../../utils/intencaoOptions";
import { confirmAction, showSuccess, showError } from "../../utils/swalHelper";

const STATUS_META = {
  PENDENTE: { label: "Pendente", bg: "warning", text: "dark" },
  APROVADA: { label: "Aprovada", bg: "success", text: "white" },
  RECUSADA: { label: "Recusada", bg: "secondary", text: "white" },
};

const dataBR = (iso) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—");

// Resumo de alertas de risco para triagem rápida (espelha as opções marcadas como `risco`).
const alertasDe = (i) => {
  const a = [];
  if (i.imovelSeguro === "NAO_SEGURO") a.push("Imóvel não é seguro/telado");
  if (i.tempoSozinho === "MAIS_8H") a.push("Pet ficaria mais de 8h sozinho por dia");
  if (i.tipoPosse === "ALUGADO" && i.alugadoAutorizaPets === "NAO") a.push("Imóvel alugado SEM autorização do proprietário");
  if (i.outrosAnimais !== "NENHUM" && (i.animaisVacinadosCastrados === "ALGUNS" || i.animaisVacinadosCastrados === "NENHUM"))
    a.push("Animais atuais não estão totalmente vacinados/castrados");
  if (i.familiaDeAcordo === "DIVERGENCIAS") a.push("Há divergências na família sobre o novo pet");
  return a;
};

// Linha de resposta da ficha; `risco` pinta de vermelho.
const Linha = ({ rotuloTxt, valor, risco }) => (
  <div className="d-flex justify-content-between gap-3 py-1 border-bottom">
    <span className="text-muted small">{rotuloTxt}</span>
    <span className="small fw-semibold text-end" style={{ color: risco ? "#dc3545" : "var(--text-color)" }}>
      {risco && <i className="fas fa-triangle-exclamation me-1"></i>}{valor}
    </span>
  </div>
);

const Ficha = ({ intencao, onAprovar, onRecusar, processando }) => {
  const alertas = useMemo(() => alertasDe(intencao), [intencao]);
  const meta = STATUS_META[intencao.status] || STATUS_META.PENDENTE;

  return (
    <Card className="border-0 shadow-sm rounded-4">
      <Card.Body className="p-4">
        <div className="d-flex align-items-center gap-3 mb-3">
          {intencao.petUrlFoto && <img src={intencao.petUrlFoto} alt={intencao.petNome} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 12 }} />}
          <div className="flex-grow-1">
            <div className="fw-bold">{intencao.adotanteNome}</div>
            <div className="text-muted small">quer adotar <strong>{intencao.petNome}</strong> • {dataBR(intencao.criadoEm)}</div>
          </div>
          <Badge bg={meta.bg} text={meta.text}>{meta.label}</Badge>
        </div>

        {/* Alertas */}
        {alertas.length > 0 && (
          <div className="rounded-3 p-3 mb-3" style={{ backgroundColor: "#f8d7da", border: "1px solid #f5c2c7" }}>
            <div className="fw-bold mb-1" style={{ color: "#842029" }}>
              <i className="fas fa-triangle-exclamation me-2"></i>{alertas.length} ponto(s) de atenção
            </div>
            <ul className="mb-0 ps-4 small" style={{ color: "#842029" }}>
              {alertas.map((t, idx) => <li key={idx}>{t}</li>)}
            </ul>
          </div>
        )}

        {/* Contato + endereço */}
        <div className="fw-bold mb-2" style={{ color: "var(--secondary-color)" }}>Contato e endereço (visita)</div>
        <Linha rotuloTxt="Telefone" valor={intencao.adotanteTelefone} />
        <Linha rotuloTxt="E-mail" valor={intencao.adotanteEmail} />
        <Linha rotuloTxt="Endereço" valor={`${intencao.logradouro}, ${intencao.numero}${intencao.complemento ? ` (${intencao.complemento})` : ""} — ${intencao.bairro}, ${intencao.cidade}/${intencao.estado} • ${intencao.cep}`} />
        <Linha rotuloTxt="Termo aceito" valor={intencao.termoAceito ? "Sim" : "Não"} risco={!intencao.termoAceito} />

        {/* Estrutura do lar */}
        <div className="fw-bold mt-3 mb-2" style={{ color: "var(--secondary-color)" }}>Estrutura do lar e rotina</div>
        <Linha rotuloTxt="Residência" valor={rotulo("tipoResidencia", intencao.tipoResidencia)} />
        <Linha rotuloTxt="Imóvel seguro" valor={rotulo("imovelSeguro", intencao.imovelSeguro)} risco={intencao.imovelSeguro === "NAO_SEGURO"} />
        <Linha rotuloTxt="Posse" valor={rotulo("tipoPosse", intencao.tipoPosse)} />
        {intencao.tipoPosse === "ALUGADO" && (
          <Linha rotuloTxt="Proprietário autoriza" valor={rotulo("alugadoAutorizaPets", intencao.alugadoAutorizaPets)} risco={intencao.alugadoAutorizaPets === "NAO"} />
        )}
        <Linha rotuloTxt="Tempo sozinho/dia" valor={rotulo("tempoSozinho", intencao.tempoSozinho)} risco={intencao.tempoSozinho === "MAIS_8H"} />

        {/* Histórico com pets */}
        <div className="fw-bold mt-3 mb-2" style={{ color: "var(--secondary-color)" }}>Histórico com pets</div>
        <Linha rotuloTxt="Outros animais" valor={rotulo("outrosAnimais", intencao.outrosAnimais)} />
        {intencao.outrosAnimais !== "NENHUM" && (
          <Linha rotuloTxt="Vacinados/castrados" valor={rotulo("animaisVacinadosCastrados", intencao.animaisVacinadosCastrados)} risco={intencao.animaisVacinadosCastrados === "ALGUNS" || intencao.animaisVacinadosCastrados === "NENHUM"} />
        )}
        <Linha rotuloTxt="Família de acordo" valor={rotulo("familiaDeAcordo", intencao.familiaDeAcordo)} risco={intencao.familiaDeAcordo === "DIVERGENCIAS"} />

        {/* Planejamento */}
        <div className="fw-bold mt-3 mb-2" style={{ color: "var(--secondary-color)" }}>Planejamento de futuro</div>
        <div className="small mb-2"><span className="text-muted d-block">Viagens / mudança:</span> {intencao.planoViagemMudanca}</div>
        <div className="small mb-2"><span className="text-muted d-block">Problemas de comportamento:</span> {intencao.planoComportamento}</div>
        {intencao.mensagem && (
          <div className="small mb-2"><span className="text-muted d-block">Mensagem do adotante:</span> {intencao.mensagem}</div>
        )}

        {/* Ações */}
        {intencao.status === "PENDENTE" && (
          <div className="d-flex gap-2 mt-4">
            <Button variant="success" className="rounded-pill px-4 fw-bold flex-grow-1" onClick={() => onAprovar(intencao)} disabled={processando}>
              <i className="fas fa-check me-2"></i>Aprovar
            </Button>
            <Button variant="outline-danger" className="rounded-pill px-4 fw-bold flex-grow-1" onClick={() => onRecusar(intencao)} disabled={processando}>
              <i className="fas fa-xmark me-2"></i>Recusar
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

const Intencoes = () => {
  const navigate = useNavigate();
  const [intencoes, setIntencoes] = useState(null); // null = carregando
  const [selecionadaId, setSelecionadaId] = useState(null);
  const [processando, setProcessando] = useState(false);

  useEffect(() => {
    getIntencoes()
      .then((lista) => {
        setIntencoes(lista);
        if (lista.length) setSelecionadaId(lista[0].id);
      })
      .catch(() => setIntencoes([]));
  }, []);

  const selecionada = intencoes?.find((i) => i.id === selecionadaId) || null;

  const atualizarStatus = async (intencao, acao, fn, verbo) => {
    const ok = await confirmAction({
      title: `${verbo} a intenção de ${intencao.adotanteNome}?`,
      text: `Adoção de ${intencao.petNome}.`,
      confirmText: `Sim, ${acao}`,
      icon: "question",
    });
    if (!ok) return;
    setProcessando(true);
    try {
      const atualizada = await fn(intencao.id);
      setIntencoes((lista) => lista.map((i) => (i.id === atualizada.id ? atualizada : i)));
      // Sinaliza a sidebar para atualizar o badge de pendentes ao vivo.
      window.dispatchEvent(new Event("intencoes:changed"));
      showSuccess(`Intenção ${acao === "aprovar" ? "aprovada" : "recusada"}`);
    } catch (err) {
      showError("Não foi possível atualizar", err.message);
    } finally {
      setProcessando(false);
    }
  };

  return (
    <AdminLayout active="intencoes" onSelect={() => navigate("/admin")}>
      <h3 className="fw-bold mb-1" style={{ color: "var(--text-color)" }}>Intenções de Adoção</h3>
      <p className="text-muted">Fichas de triagem enviadas pelos adotantes. Pontos de atenção aparecem em vermelho.</p>

      {intencoes === null ? (
        <div className="text-center py-5"><Spinner animation="border" style={{ color: "var(--primary-color)" }} /></div>
      ) : intencoes.length === 0 ? (
        <Card className="border-0 shadow-sm rounded-4">
          <Card.Body className="text-center text-muted py-5">
            <i className="fas fa-inbox fa-2x opacity-50 mb-2 d-block"></i>
            Nenhuma intenção de adoção recebida ainda.
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {/* Lista */}
          <Col lg={4}>
            {intencoes.map((i) => {
              const meta = STATUS_META[i.status] || STATUS_META.PENDENTE;
              const qtdAlertas = alertasDe(i).length;
              const ativo = i.id === selecionadaId;
              return (
                <Card
                  key={i.id}
                  className="border-0 shadow-sm rounded-4 mb-2"
                  role="button"
                  onClick={() => setSelecionadaId(i.id)}
                  style={{ cursor: "pointer", outline: ativo ? "2px solid var(--primary-color)" : "none" }}
                >
                  <Card.Body className="d-flex align-items-center gap-2 p-3">
                    {i.petUrlFoto && <img src={i.petUrlFoto} alt={i.petNome} style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 10 }} />}
                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="fw-semibold text-truncate">{i.adotanteNome}</div>
                      <div className="text-muted small text-truncate">{i.petNome} • {dataBR(i.criadoEm)}</div>
                    </div>
                    {qtdAlertas > 0 && <Badge bg="danger" pill title={`${qtdAlertas} alerta(s)`}>{qtdAlertas}</Badge>}
                    <Badge bg={meta.bg} text={meta.text}>{meta.label}</Badge>
                  </Card.Body>
                </Card>
              );
            })}
          </Col>

          {/* Ficha */}
          <Col lg={8}>
            {selecionada && (
              <Ficha
                intencao={selecionada}
                processando={processando}
                onAprovar={(i) => atualizarStatus(i, "aprovar", aprovarIntencao, "Aprovar")}
                onRecusar={(i) => atualizarStatus(i, "recusar", recusarIntencao, "Recusar")}
              />
            )}
          </Col>
        </Row>
      )}
    </AdminLayout>
  );
};

export default Intencoes;
