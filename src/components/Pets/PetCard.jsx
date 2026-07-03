import React from 'react';
import { useAuth } from '../../context/AuthContext';

const PetCard = ({ pet, onOpenModal }) => {
    const { isAuthenticated, isAdmin, openAuthModal, isFavorito, toggleFavorito } = useAuth() || {};

    if (!pet) return null;

    const { nome, idade, genero, especie, urlFoto, url_foto } = pet;
    const foto = urlFoto || url_foto;
    const favorito = isFavorito?.(pet.id);

    const open = () => onOpenModal?.(pet);

    const handleCardKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
        }
    };

    // Coração: deslogado abre o modal de login; logado faz o toggle no backend.
    const handleFavorito = async (e) => {
        e.stopPropagation();
        if (!isAuthenticated) {
            openAuthModal?.('login');
            return;
        }
        try {
            await toggleFavorito?.(pet.id);
        } catch {
            /* silencioso — o coração só não muda de estado */
        }
    };

    return (
        <div className="col-12 col-md-6 col-lg-3 mb-4">
            <div
                className="card h-100 border-0 shadow-sm custom-card-hover position-relative"
                style={{ borderRadius: '20px', cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                onClick={open}
                onKeyDown={handleCardKeyDown}
                aria-label={`Ver detalhes de ${nome}`}
            >
                {/* Admin não interage com o site — coração só para visitantes/adotantes. */}
                {!isAdmin && (
                    <button
                        type="button"
                        onClick={handleFavorito}
                        className="d-flex align-items-center justify-content-center"
                        aria-label={favorito ? `Remover ${nome} dos favoritos` : `Adicionar ${nome} aos favoritos`}
                        aria-pressed={!!favorito}
                        style={{
                            position: 'absolute', top: '12px', right: '12px', zIndex: 2,
                            width: '40px', height: '40px', borderRadius: '50%', border: 'none',
                            background: 'rgba(255,255,255,0.92)', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            cursor: 'pointer',
                        }}
                    >
                        <i
                            className={favorito ? 'fas fa-heart' : 'far fa-heart'}
                            style={{ color: favorito ? 'var(--primary-color)' : '#888', fontSize: '1.05rem' }}
                        ></i>
                    </button>
                )}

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
