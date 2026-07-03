import React, { useState, useEffect } from "react";
import { Modal, Form, Button, Spinner, Alert, InputGroup } from "react-bootstrap";
import { GoogleLogin } from "@react-oauth/google";
import { forgotPassword, resetPassword } from "../../services/authService";

const ORANGE = "var(--primary-color)";

// Campo de senha com "olhinho" para mostrar/ocultar.
const CampoSenha = ({ name, value, onChange, placeholder, autoComplete }) => {
  const [mostrar, setMostrar] = useState(false);
  return (
    <InputGroup>
      <Form.Control
        type={mostrar ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={6}
        autoComplete={autoComplete}
        required
      />
      <Button
        variant="outline-secondary"
        type="button"
        onClick={() => setMostrar((m) => !m)}
        tabIndex={-1}
        aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"}
      >
        <i className={`fas ${mostrar ? "fa-eye-slash" : "fa-eye"}`}></i>
      </Button>
    </InputGroup>
  );
};

const VAZIO = { nomeCompleto: "", email: "", telefone: "", senha: "", confirmarSenha: "" };
const RESET_VAZIO = { etapa: null, email: "", codigo: "", senha: "", confirma: "" };

const AuthModal = ({ show, initialTab = "login", onClose, onLogin, onRegister, onGoogle }) => {
  const [tab, setTab] = useState(initialTab);
  const [form, setForm] = useState(VAZIO);
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [reset, setReset] = useState(RESET_VAZIO); // fluxo "esqueci minha senha"

  // Reseta ao abrir / trocar de aba.
  useEffect(() => {
    if (show) { setTab(initialTab); setErro(""); setAviso(""); setReset(RESET_VAZIO); }
  }, [show, initialTab]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const onResetChange = (campo) => (e) => setReset((r) => ({ ...r, [campo]: e.target.value }));

  const trocarTab = (t) => { setTab(t); setErro(""); setAviso(""); setReset(RESET_VAZIO); };

  const submit = async (e) => {
    e.preventDefault();
    setErro("");

    if (tab === "register" && form.senha !== form.confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setCarregando(true);
    try {
      if (tab === "login") {
        await onLogin({ email: form.email, senha: form.senha });
      } else {
        await onRegister({
          nomeCompleto: form.nomeCompleto,
          email: form.email,
          telefone: form.telefone,
          senha: form.senha,
        });
      }
      setForm(VAZIO);
      setAceitouTermos(false);
    } catch (err) {
      setErro(err.message || "Algo deu errado. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  // ===== Esqueci minha senha =====
  const pedirCodigo = async (e) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await forgotPassword(reset.email.trim());
      setReset((r) => ({ ...r, etapa: "redefinir" }));
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  const redefinir = async (e) => {
    e.preventDefault();
    setErro("");
    if (reset.senha !== reset.confirma) {
      setErro("As senhas não coincidem.");
      return;
    }
    setCarregando(true);
    try {
      await resetPassword({ email: reset.email.trim(), codigo: reset.codigo.trim(), novaSenha: reset.senha });
      setReset(RESET_VAZIO);
      setTab("login");
      setAviso("Senha redefinida! Entre com a sua nova senha.");
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  // Login social com Google — recebe o ID token (credential) e delega ao contexto.
  const handleGoogle = async (credentialResponse) => {
    setErro("");
    setCarregando(true);
    try {
      await onGoogle(credentialResponse.credential);
    } catch (err) {
      setErro(err.message || "Não foi possível entrar com o Google.");
    } finally {
      setCarregando(false);
    }
  };

  const isLogin = tab === "login";
  const noReset = reset.etapa !== null;

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Body className="p-4">
        <div className="text-center mb-3">
          <h4 className="fw-bold mb-1" style={{ color: "var(--text-color)" }}>
            {noReset ? "Recuperar senha" : isLogin ? "Bem-vindo de volta" : "Criar conta"}
          </h4>
          <p className="text-muted small mb-0">
            {noReset
              ? (reset.etapa === "pedir" ? "Enviaremos um código para o seu e-mail." : "Digite o código e a nova senha.")
              : isLogin ? "Entre para favoritar e adotar." : "Leva menos de um minuto."}
          </p>
        </div>

        {erro && <Alert variant="danger" className="py-2 small">{erro}</Alert>}
        {aviso && <Alert variant="success" className="py-2 small">{aviso}</Alert>}

        {noReset ? (
          /* ===== Fluxo de recuperação de senha ===== */
          reset.etapa === "pedir" ? (
            <Form onSubmit={pedirCodigo}>
              <Form.Group className="mb-4">
                <Form.Label className="small fw-bold text-muted">E-mail da conta</Form.Label>
                <Form.Control type="email" value={reset.email} onChange={onResetChange("email")} placeholder="voce@email.com" autoComplete="email" required />
              </Form.Group>
              <Button type="submit" disabled={carregando} className="w-100 fw-bold text-white py-2" style={{ backgroundColor: ORANGE, border: "none" }}>
                {carregando ? <Spinner size="sm" animation="border" /> : "Enviar código"}
              </Button>
            </Form>
          ) : (
            <Form onSubmit={redefinir}>
              <p className="small text-muted">Se existir uma conta com <strong>{reset.email}</strong>, enviamos um código de 6 dígitos.</p>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Código</Form.Label>
                <Form.Control value={reset.codigo} onChange={(e) => setReset((r) => ({ ...r, codigo: e.target.value.replace(/\D/g, "").slice(0, 6) }))} placeholder="000000" inputMode="numeric" style={{ letterSpacing: "0.3em", textAlign: "center", fontWeight: 600 }} required />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">Nova senha</Form.Label>
                <CampoSenha value={reset.senha} onChange={onResetChange("senha")} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
              </Form.Group>
              <Form.Group className="mb-4">
                <Form.Label className="small fw-bold text-muted">Confirmar nova senha</Form.Label>
                <CampoSenha value={reset.confirma} onChange={onResetChange("confirma")} placeholder="Repita a senha" autoComplete="new-password" />
              </Form.Group>
              <Button type="submit" disabled={carregando} className="w-100 fw-bold text-white py-2" style={{ backgroundColor: ORANGE, border: "none" }}>
                {carregando ? <Spinner size="sm" animation="border" /> : "Redefinir senha"}
              </Button>
            </Form>
          )
        ) : (
          /* ===== Login / Cadastro ===== */
          <>
            <div className="d-flex gap-2 mb-4">
              <Button variant={isLogin ? "warning" : "outline-secondary"} className={`flex-fill fw-semibold ${isLogin ? "text-white" : ""}`} onClick={() => trocarTab("login")}>
                Entrar
              </Button>
              <Button variant={!isLogin ? "warning" : "outline-secondary"} className={`flex-fill fw-semibold ${!isLogin ? "text-white" : ""}`} onClick={() => trocarTab("register")}>
                Cadastrar
              </Button>
            </div>

            <Form onSubmit={submit}>
              {!isLogin && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold text-muted">Nome completo</Form.Label>
                    <Form.Control name="nomeCompleto" value={form.nomeCompleto} onChange={onChange} placeholder="Seu nome" required />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold text-muted">Telefone</Form.Label>
                    <Form.Control name="telefone" value={form.telefone} onChange={onChange} placeholder="(47) 99999-9999" required />
                  </Form.Group>
                </>
              )}
              <Form.Group className="mb-3">
                <Form.Label className="small fw-bold text-muted">E-mail</Form.Label>
                <Form.Control type="email" name="email" value={form.email} onChange={onChange} placeholder="voce@email.com" autoComplete="email" required />
              </Form.Group>
              <Form.Group className={isLogin ? "mb-2" : "mb-3"}>
                <Form.Label className="small fw-bold text-muted">Senha</Form.Label>
                <CampoSenha name="senha" value={form.senha} onChange={onChange} placeholder={isLogin ? "Sua senha" : "Mínimo 6 caracteres"} autoComplete={isLogin ? "current-password" : "new-password"} />
              </Form.Group>

              {isLogin && (
                <div className="text-end mb-4">
                  <button type="button" className="btn btn-link p-0 small text-decoration-none fw-semibold" style={{ color: ORANGE }} onClick={() => { setErro(""); setAviso(""); setReset({ ...RESET_VAZIO, etapa: "pedir", email: form.email }); }}>
                    Esqueci minha senha
                  </button>
                </div>
              )}

              {!isLogin && (
                <>
                  <Form.Group className="mb-4">
                    <Form.Label className="small fw-bold text-muted">Confirmar senha</Form.Label>
                    <CampoSenha name="confirmarSenha" value={form.confirmarSenha} onChange={onChange} placeholder="Repita a senha" autoComplete="new-password" />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Check
                      type="checkbox"
                      id="aceito-termos"
                      checked={aceitouTermos}
                      onChange={(e) => setAceitouTermos(e.target.checked)}
                      required
                      label={
                        <span className="small text-muted">
                          Li e aceito os{" "}
                          <a href="/termos" target="_blank" rel="noreferrer" className="fw-semibold text-decoration-none" style={{ color: ORANGE }}>
                            Termos de Uso e a Política de Privacidade
                          </a>.
                        </span>
                      }
                    />
                  </Form.Group>
                </>
              )}

              <Button type="submit" disabled={carregando} className="w-100 fw-bold text-white py-2" style={{ backgroundColor: ORANGE, border: "none" }}>
                {carregando ? <Spinner size="sm" animation="border" /> : isLogin ? "Entrar" : "Criar conta"}
              </Button>
            </Form>

            {/* Divisor + login social */}
            <div className="d-flex align-items-center gap-2 my-3 text-muted small">
              <hr className="flex-grow-1 m-0" />ou<hr className="flex-grow-1 m-0" />
            </div>
            <div className="d-flex justify-content-center">
              <GoogleLogin
                onSuccess={handleGoogle}
                onError={() => setErro("Não foi possível entrar com o Google.")}
                text={isLogin ? "signin_with" : "signup_with"}
                shape="pill"
                width="280"
              />
            </div>
          </>
        )}

        <p className="text-center text-muted small mt-3 mb-0">
          {noReset ? (
            <button type="button" className="btn btn-link p-0 align-baseline fw-semibold text-decoration-none" style={{ color: ORANGE }} onClick={() => trocarTab("login")}>
              <i className="fas fa-arrow-left me-1"></i>Voltar ao login
            </button>
          ) : isLogin ? (
            <>Ainda não tem conta?{" "}
              <button type="button" className="btn btn-link p-0 align-baseline fw-semibold text-decoration-none" style={{ color: ORANGE }} onClick={() => trocarTab("register")}>Cadastre-se</button>
            </>
          ) : (
            <>Já tem conta?{" "}
              <button type="button" className="btn btn-link p-0 align-baseline fw-semibold text-decoration-none" style={{ color: ORANGE }} onClick={() => trocarTab("login")}>Entrar</button>
            </>
          )}
        </p>
      </Modal.Body>
    </Modal>
  );
};

export default AuthModal;
