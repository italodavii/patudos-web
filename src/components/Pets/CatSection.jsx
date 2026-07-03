import React from "react";
import { Link } from "react-router-dom";
import PetCard from "./PetCard";

const CatSection = ({ pets, onOpenModal }) => {
    // Em vez de retornar null, verificamos dentro do return
    return (
        <section className="py-5 bg-light rounded-4 shadow-sm my-4">
            <div className="container">
                <div className="d-flex align-items-center mb-4">
                    <h4 className="fw-bold mb-0">
                        <i className="fas fa-cat me-2 text-warning"></i> Gatos para Adoção
                    </h4>
                    <div className="ms-3 flex-grow-1" style={{ borderBottom: '1px solid var(--primary-color)' }}></div>
                </div>

                {!pets || pets.length === 0 ? (
                    <div className="text-center py-5 bg-light rounded-4 border">
                        <div className="mb-3">
                            <i className="fas fa-paw fa-3x text-muted opacity-50"></i>
                        </div>
                        <h4 className="text-muted fw-bold">Nenhum gatinho por aqui no momento!</h4>
                        <p className="text-muted">
                            Parece que todos os nossos amigos encontraram um lar ou estão em processo de adoção.
                            <br />Confira nossa seção de cães ou volte mais tarde!
                        </p>
                    </div>
                ) : (
                    <div className="row g-4">
                        {pets.map(pet => (
                            <PetCard key={pet.id} pet={pet} onOpenModal={() => onOpenModal(pet)} />
                        ))}
                    </div>
                )}

                {/* Leva ao catálogo já filtrado por gatos */}
                <div className="text-center mt-2">
                    <Link
                        to="/catalogo?especie=Gato"
                        className="btn fw-bold text-muted rounded-lg px-3 py-2"
                        style={{ borderColor: 'var(--text-muted)' }}
                        >
                        Ver Todos os Gatos <i className="fas fa-arrow-right ms-2"></i>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default CatSection;