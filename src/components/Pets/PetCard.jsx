import React from 'react';

const PetCard = ({ pet, onOpenModal }) => {
    if (!pet) return null;

    const { nome, idade, genero, especie, urlFoto, url_foto } = pet;
    const foto = urlFoto || url_foto;

    const open = () => onOpenModal?.(pet);

    const handleCardKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
        }
    };

    return (
        <div className="col-12 col-md-6 col-lg-3 mb-4">
            <div
                className="card h-100 border-0 shadow-sm custom-card-hover"
                style={{ borderRadius: '20px', cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                onClick={open}
                onKeyDown={handleCardKeyDown}
                aria-label={`Ver detalhes de ${nome}`}
            >
                      
                <div className="ratio ratio-1x1 overflow-hidden" style={{ borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }}>
                    <img 
                        src={foto} 
                        className="card-img-top object-fit-cover transition-img" 
                        alt={nome} 
                    />
                </div>

                <div className="card-body p-3 text-center">
                    <h5 className="fw-bold mb-1" style={{ color: 'var(--text-color)' }}>{nome}</h5>
                    <p className="text-muted small mb-3">
                        {especie} • {genero} • {idade}
                    </p>
                    
                    <button
                        type="button"
                        className="btn btn-outline-primary w-100 fw-bold py-2 btn-custom-pet" 
                        style={{ borderRadius: 'var(--border-radius-pill)', borderColor: 'var(--primary-color)', color: 'var(--primary-color)' }}
                        onClick={(e) => {
                            e.stopPropagation();
                            open();
                        }}
                    >
                        CONHECER
                    </button>
                </div>
            </div>
        </div>
  );
};

export default PetCard;
