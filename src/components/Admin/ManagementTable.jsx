import React, { useState } from "react";
import { Card, Button, InputGroup, Form } from "react-bootstrap";

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const formatarData = (d) => {
    if (!d) return "—";
    const p = d.split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d;
};

const Thumb = ({ url, nome }) => (
    <div className="admin-thumb rounded-circle bg-light d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0 text-secondary fw-semibold" style={{ fontSize: "0.8rem" }}>
        {url ? <img src={url} alt={nome} className="w-100 h-100" style={{ objectFit: "cover" }} /> : (nome?.[0]?.toUpperCase() || "?")}
    </div>
);

const ActionBtn = ({ icon, color, title, onClick }) => (
    <button type="button" className={`btn btn-light btn-sm rounded-circle border-0 ${color}`} title={title} style={{ width: 32, height: 32 }} onClick={onClick}>
        <i className={`fas ${icon} fa-xs`} aria-hidden="true"></i>
    </button>
);

const tabStyle = (on) => ({
    color: on ? "var(--primary-color)" : "#9aa6b2",
    borderBottom: on ? "2px solid var(--primary-color)" : "2px solid transparent",
});

const StatusBadge = ({ adotado }) => (
    <span className={`badge rounded-pill ${adotado ? "bg-secondary-subtle text-secondary" : "bg-success-subtle text-success"}`}>
        {adotado ? "Adotado" : "Disponível"}
    </span>
);

const ManagementTable = ({
    activeTab, onTabChange, pets = [], eventos = [],
    onViewPet, onViewEvent,
    onAddPet, onEditPet, onDeletePet, onAdoptPet,
    onAddEvent, onEditEvent, onDeleteEvent,
}) => {
    const isPets = activeTab === "pets";
    const [busca, setBusca] = useState("");

    // Filtra por nome (pets) / título (eventos) — essencial quando há muitos registros.
    const termo = busca.trim().toLowerCase();
    const petsFiltrados = termo ? pets.filter((p) => p.nome?.toLowerCase().includes(termo)) : pets;
    const eventosFiltrados = termo ? eventos.filter((e) => e.titulo?.toLowerCase().includes(termo)) : eventos;
    const listaFiltrada = isPets ? petsFiltrados : eventosFiltrados;

    return (
        <Card className="border-0 shadow-sm rounded-4">
            <Card.Body className="p-3">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                    <div className="d-flex gap-4">
                        <button type="button" className="btn btn-link text-decoration-none p-0 pb-2 fw-semibold" style={tabStyle(isPets)} onClick={() => onTabChange("pets")}>Pets</button>
                        <button type="button" className="btn btn-link text-decoration-none p-0 pb-2 fw-semibold" style={tabStyle(!isPets)} onClick={() => onTabChange("eventos")}>Eventos</button>
                    </div>
                    <Button size="sm" className="text-white fw-semibold" style={{ backgroundColor: "var(--primary-color)", border: "none" }} onClick={isPets ? onAddPet : onAddEvent}>
                        <i className="fas fa-plus me-1" aria-hidden="true"></i> {isPets ? "Adicionar pet" : "Novo evento"}
                    </Button>
                </div>

                {/* Busca por nome/título */}
                <InputGroup size="sm" className="mb-3"style={{width:'20%'}}>
                    <InputGroup.Text className="bg-white border-end-0" ><i className="fas fa-magnifying-glass text-muted"></i></InputGroup.Text>
                    <Form.Control
                        className="border-start-0"
                        placeholder={isPets ? "Buscar pet..." : "Buscar evento..."}
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                    />
                    {busca && (
                        <Button variant="outline-secondary" onClick={() => setBusca("")} title="Limpar"><i className="fas fa-xmark"></i></Button>
                    )}
                </InputGroup>

                {listaFiltrada.length === 0 ? (
                    <p className="text-muted small text-center py-4 mb-0">
                        {termo ? "Nenhum resultado para a busca." : "Nenhum registro encontrado."}
                    </p>
                ) : isPets ? (
                    petsFiltrados.map((p) => {
                        const adotado = p.status === "adotado";
                        return (
                            <div key={p.id} className="row align-items-center g-2 py-2 border-bottom mx-0">
                                <div className="col-7 col-md-5 d-flex align-items-center gap-3 admin-rowname" style={{ minWidth: 0 }} onClick={() => onViewPet?.(p)} title="Ver detalhes">
                                    <Thumb url={p.urlFoto || p.url_foto} nome={p.nome} />
                                    <div style={{ minWidth: 0 }}>
                                        <div className="fw-medium text-truncate admin-rowname-title" style={{ color: "#2b3440" }}>{p.nome}</div>
                                        <small className="text-muted d-md-none">{cap(p.especie)} · {adotado ? "Adotado" : "Disponível"}</small>
                                    </div>
                                </div>
                                <div className="col-md-3 d-none d-md-block text-muted">{cap(p.especie)}</div>
                                <div className="col-md-2 d-none d-md-block"><StatusBadge adotado={adotado} /></div>
                                <div className="col-5 col-md-2 d-flex justify-content-end align-items-center gap-2">
                                    {!adotado && <ActionBtn icon="fa-check" color="text-success" title="Marcar como adotado" onClick={() => onAdoptPet(p)} />}
                                    <ActionBtn icon="fa-pencil-alt" color="text-primary" title="Editar" onClick={() => onEditPet(p)} />
                                    <ActionBtn icon="fa-trash-alt" color="text-danger" title="Excluir" onClick={() => onDeletePet(p.id)} />
                                </div>
                            </div>
                        );
                    })
                ) : (
                    eventosFiltrados.map((ev) => (
                        <div key={ev.id} className="row align-items-center g-2 py-2 border-bottom mx-0">
                            <div className="col-7 col-md-6 d-flex align-items-center gap-3 admin-rowname" style={{ minWidth: 0 }} onClick={() => onViewEvent?.(ev)} title="Ver detalhes">
                                <Thumb url={ev.urlFoto || ev.url_foto} nome={ev.titulo} />
                                <div style={{ minWidth: 0 }}>
                                    <div className="fw-medium text-truncate admin-rowname-title" style={{ color: "#2b3440" }}>{ev.titulo}</div>
                                    <small className="text-muted d-md-none">{formatarData(ev.data)}</small>
                                </div>
                            </div>
                            <div className="col-md-3 d-none d-md-block text-muted">{formatarData(ev.data)}</div>
                            <div className="col-5 col-md-3 d-flex justify-content-end align-items-center gap-2">
                                <ActionBtn icon="fa-pencil-alt" color="text-primary" title="Editar" onClick={() => onEditEvent(ev)} />
                                <ActionBtn icon="fa-trash-alt" color="text-danger" title="Excluir" onClick={() => onDeleteEvent(ev.id)} />
                            </div>
                        </div>
                    ))
                )}
            </Card.Body>
        </Card>
    );
};

export default ManagementTable;
