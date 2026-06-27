import React from "react";

// Sub-componente para cada linha da lista
const ManagementItem = ({ title, subtitle, icon, imageUrl, onEdit, onAdopt, onDelete }) => (
    <div className="d-flex align-items-center justify-content-between p-3 mb-2 rounded-3 border-bottom bg-white shadow-sm-hover">
        <div className="d-flex align-items-center">
            {/* Avatar lateral — imagem do item, com fallback para ícone */}
            <div className="rounded-circle bg-light d-flex align-items-center justify-content-center me-3 overflow-hidden"
                style={{ width: '45px', height: '45px', minWidth: '45px' }}>
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={title}
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                    />
                ) : (
                    <i className={`fas ${icon} text-secondary`}></i>
                )}
            </div>

            <div>
                <h6 className="mb-0 fw-bold text-dark">{title}</h6>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>{subtitle}</small>
            </div>
        </div>

        {/* Ações: Adotar, Editar e Excluir */}
        <div className="d-flex gap-2">
            {/* Botão Definir como Adotado - Só aparece se for a lista de Pets */}
            {onAdopt && (
                <button
                    onClick={onAdopt}
                    className="btn btn-light btn-sm rounded-circle text-success border-0 shadow-xs"
                    title="Definir como Adotado"
                    style={{ width: '32px', height: '32px' }}
                >
                    <i className="fas fa-check fa-xs"></i>
                </button>
            )}

            {/* Botão Editar */}
            <button
                onClick={onEdit}
                className="btn btn-light btn-sm rounded-circle text-primary border-0 shadow-xs"
                title="Editar"
                style={{ width: '32px', height: '32px' }}
            >
                <i className="fas fa-pencil-alt fa-xs"></i>
            </button>

            {/* Botão Excluir */}
            <button
                onClick={onDelete}
                className="btn btn-light btn-sm rounded-circle text-danger border-0 shadow-xs"
                title="Excluir"
                style={{ width: '32px', height: '32px' }}
            >
                <i className="fas fa-trash-alt fa-xs"></i>
            </button>
        </div>
    </div>
);

const ManagementList = ({ title, buttonText, items, icon, onAdd, onEdit, onDelete, onAdopt }) => {
    return (
        <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div className="card-body p-4">
                {/* Cabeçalho da Lista */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold m-0 text-dark">{title}</h5>
                    <button
                        onClick={onAdd}
                        className="btn btn-warning btn-sm fw-bold px-3 rounded shadow-sm text-white"
                        style={{ fontSize: '0.75rem' }}
                    >
                        + {buttonText.toUpperCase()}
                    </button>
                </div>

                {/* Lista de Itens */}
                <div className="management-items-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {items && items.length > 0 ? (
                            items.map((item) => (
                                <ManagementItem
                                    key={item.id}
                                    title={item.nome || item.titulo}
                                    subtitle={item.especie || item.data}
                                    icon={icon}
                                    imageUrl={item.urlFoto || item.url_foto}
                                    onEdit={() => onEdit(item)}
                                    onDelete={() => onDelete(item.id)}
                                    onAdopt={onAdopt ? () => onAdopt(item) : null}
                                />
                            ))
                    ) : (
                        <div className="text-center py-5">
                            <p className="text-muted small">Nenhum registro encontrado.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManagementList;