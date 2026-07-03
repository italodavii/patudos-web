import React, { useState } from "react";
import { Form, Button, Spinner, Badge, InputGroup } from "react-bootstrap";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../context/AuthContext";
import { showSuccess, showError } from "../../utils/swalHelper";

// Campo de e-mail do perfil com troca segura:
// - conta NÃO verificada → editável, troca direta (dispara novo código).
// - conta VERIFICADA → read-only; "Alterar e-mail" exige confirmação (senha ou Google),
//   manda código ao NOVO e-mail (o atual segue valendo) e avisa o e-mail antigo.
const AlterarEmailPerfil = () => {
  const { user, emailVerificado, trocarEmail, solicitarTrocaEmail, confirmarTrocaEmail, reenviarTrocaEmail, cancelarTrocaEmail } = useAuth();
  const temSenha = !!user?.temSenha;

  const [modo, setModo] = useState(user?.emailPendente ? "confirmar" : "fechado"); // fechado | solicitar | confirmar
  const [emailEdit, setEmailEdit] = useState(user?.email || ""); // conta não verificada
  const [novoEmail, setNovoEmail] = useState("");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [googleToken, setGoogleToken] = useState(null);
  const [codigo, setCodigo] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => { setNovoEmail(""); setSenhaAtual(""); setGoogleToken(null); setCodigo(""); };

  // ---- conta NÃO verificada: troca direta ----
  const atualizarDireto = async () => {
    setBusy(true);
    try {
      await trocarEmail(emailEdit.trim());
      showSuccess("E-mail atualizado", "Enviamos um novo código para confirmá-lo.");
    } catch (err) {
      showError("Não foi possível trocar o e-mail", err.message);
    } finally { setBusy(false); }
  };

  // ---- conta verificada: fluxo protegido ----
  const enviarSolicitacao = async () => {
    setBusy(true);
    try {
      await solicitarTrocaEmail({ senhaAtual, googleIdToken: googleToken, novoEmail: novoEmail.trim() });
      setModo("confirmar");
      showSuccess("Código enviado", "Confira o NOVO e-mail e digite o código.");
    } catch (err) {
      showError("Não foi possível solicitar a troca", err.message);
    } finally { setBusy(false); }
  };

  const confirmar = async () => {
    setBusy(true);
    try {
      await confirmarTrocaEmail(codigo.trim());
      reset();
      setModo("fechado");
      showSuccess("E-mail alterado!", "Seu novo e-mail está confirmado.");
    } catch (err) {
      showError("Não foi possível confirmar", err.message);
    } finally { setBusy(false); }
  };

  const reenviar = async () => {
    try { await reenviarTrocaEmail(); showSuccess("Código reenviado"); }
    catch (err) { showError("Não foi possível reenviar", err.message); }
  };

  const cancelar = async () => {
    try { await cancelarTrocaEmail(); } catch { /* ignora */ }
    reset();
    setModo("fechado");
  };

  // ===== Render =====

  // Conta ainda não verificada: campo editável (troca direta).
  if (!emailVerificado) {
    const mudou = emailEdit.trim().toLowerCase() !== (user?.email || "").toLowerCase();
    return (
      <>
        <Form.Label className="small fw-bold text-muted d-flex align-items-center gap-2">
          E-mail <Badge bg="warning" text="dark">Não verificado</Badge>
        </Form.Label>
        <div className="d-flex gap-2">
          <Form.Control type="email" value={emailEdit} onChange={(e) => setEmailEdit(e.target.value)} />
          {mudou && (
            <Button type="button" variant="outline-secondary" onClick={atualizarDireto} disabled={busy} title="Atualizar e-mail">
              {busy ? <Spinner size="sm" animation="border" /> : "Atualizar"}
            </Button>
          )}
        </div>
      </>
    );
  }

  // Conta verificada.
  return (
    <>
      <Form.Label className="small fw-bold text-muted d-flex align-items-center gap-2">
        E-mail <Badge bg="success"><i className="fas fa-check me-1"></i>Verificado</Badge>
      </Form.Label>

      {modo === "fechado" && (
        <div className="d-flex gap-2">
          <Form.Control value={user.email} disabled readOnly />
          <Button type="button" variant="outline-secondary" onClick={() => setModo("solicitar")}>Alterar</Button>
        </div>
      )}

      {modo === "solicitar" && (
        <div className="border rounded-3 p-3 mt-1">
          <div className="small text-muted mb-2">Por segurança, confirme sua identidade para alterar o e-mail.</div>
          <Form.Group className="mb-2">
            <Form.Label className="small fw-bold text-muted">Novo e-mail</Form.Label>
            <Form.Control type="email" value={novoEmail} onChange={(e) => setNovoEmail(e.target.value)} placeholder="novo@email.com" />
          </Form.Group>

          {temSenha ? (
            <Form.Group className="mb-2">
              <Form.Label className="small fw-bold text-muted">Senha atual</Form.Label>
              <Form.Control type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} autoComplete="current-password" />
            </Form.Group>
          ) : (
            <div className="mb-2">
              <Form.Label className="small fw-bold text-muted d-block">Confirme com o Google</Form.Label>
              {googleToken ? (
                <span className="text-success small"><i className="fas fa-check me-1"></i>Identidade confirmada</span>
              ) : (
                <GoogleLogin onSuccess={(c) => setGoogleToken(c.credential)} onError={() => showError("Falha", "Não foi possível confirmar com o Google.")} text="continue_with" shape="pill" />
              )}
            </div>
          )}

          <div className="d-flex gap-2 mt-2">
            <Button type="button" className="fw-bold text-white" style={{ backgroundColor: "var(--primary-color)", border: "none" }}
              onClick={enviarSolicitacao}
              disabled={busy || !novoEmail.trim() || (temSenha ? !senhaAtual : !googleToken)}>
              {busy ? <Spinner size="sm" animation="border" /> : "Enviar código"}
            </Button>
            <Button type="button" variant="link" className="text-muted text-decoration-none" onClick={() => { reset(); setModo("fechado"); }}>Cancelar</Button>
          </div>
        </div>
      )}

      {modo === "confirmar" && (
        <div className="border rounded-3 p-3 mt-1">
          <div className="small text-muted mb-2">
            Enviamos um código para <strong>{user.emailPendente || novoEmail}</strong>. Digite-o para concluir a troca.
          </div>
          <InputGroup>
            <Form.Control value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" inputMode="numeric" style={{ letterSpacing: "0.3em", textAlign: "center", fontWeight: 600 }} />
            <Button type="button" className="fw-bold text-white" style={{ backgroundColor: "var(--primary-color)", border: "none" }} onClick={confirmar} disabled={busy || codigo.length < 6}>
              {busy ? <Spinner size="sm" animation="border" /> : "Confirmar"}
            </Button>
          </InputGroup>
          <div className="d-flex gap-3 mt-2">
            <Button type="button" variant="link" className="p-0 small text-decoration-none" onClick={reenviar}>Reenviar código</Button>
            <Button type="button" variant="link" className="p-0 small text-decoration-none text-muted" onClick={cancelar}>Cancelar troca</Button>
          </div>
        </div>
      )}
    </>
  );
};

export default AlterarEmailPerfil;
