import { Container, Row, Col, Spinner, Pagination } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PetFilters from '../../components/Filters/PetFilters';
import PetCard from '../../components/Pets/PetCard'; // Seu componente de card existente
import PetModal from '../../components/Pets/PetModal';
import PetSkeleton from '../../components/Loading/PetSkeleton';
import { getPetsPaginados } from '../../services/petService';

// Normaliza o ?especie=... da URL para os valores que o filtro usa (Gato/Cachorro).
const normalizarEspecie = (v) => {
  const s = (v || '').toLowerCase();
  if (s === 'gato') return 'Gato';
  if (s === 'cachorro' || s === 'cao' || s === 'cão') return 'Cachorro';
  return 'todos';
};

const PetCatalog = () => {
  const [searchParams] = useSearchParams();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  // Filtro inicial vem da URL (ex.: vindo de "Ver Todos os Gatos" na Home).
  const [filters, setFilters] = useState(() => ({
    especie: normalizarEspecie(searchParams.get('especie')),
    genero: 'todos',
    idade: 'todos',
  }));
  const [selectedPet, setSelectedPet] = useState(null);

  // Recebe page/filters explícitos para evitar closure desatualizada.
  const fetchPets = async (targetPage = page, targetFilters = filters) => {
    setLoading(true);
    try {
      const data = await getPetsPaginados(targetPage, 12, targetFilters);
      setPets(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPets(page, filters); }, [page]);

  // Aplica os filtros: volta para a 1ª página. Se já está nela, busca direto
  // (setPage(0) não dispararia o useEffect).
  const handleApply = () => {
    if (page !== 0) setPage(0);
    else fetchPets(0, filters);
  };

  return (
    <Container className="py-2">
      <PetFilters filters={filters} setFilters={setFilters} onApply={handleApply} />

      {loading ? (
        <Row className="g-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <PetSkeleton key={index} />
          ))}
        </Row>
      ) : pets.length === 0 ? (
        <div className="text-center py-5 bg-light rounded-4 border my-4">
          <div className="mb-3">
            <i className="fas fa-paw fa-3x text-muted opacity-50"></i>
          </div>
          <h5 className="fw-bold text-muted mb-2">Nenhum patudo encontrado</h5>
          <p className="text-muted small">No momento não temos pets disponíveis com estes filtros. Tente alterar sua busca!</p>
        </div>
      ) : (
        <>
            <Row className="g-4">
                {pets.map(pet => (
                    <PetCard 
                        key={pet.id}
                        pet={pet} 
                        onOpenModal={(pet) => setSelectedPet(pet)} 
                    />
                ))}
            </Row>

          {/* Paginação Bootstrap */}
            <div className="d-flex justify-content-center mt-4">
                <Pagination>
                <Pagination.Prev disabled={page === 0} onClick={() => setPage(page - 1)}>
                    Anterior
                </Pagination.Prev>
                {[...Array(totalPages)].map((_, i) => (
                    <Pagination.Item key={i} active={i === page} onClick={() => setPage(i)}>
                    {i + 1}
                    </Pagination.Item>
                ))}
                <Pagination.Next disabled={page === totalPages - 1} onClick={() => setPage(page + 1)}>
                    Próximo
                </Pagination.Next>
                </Pagination>
            </div>
        </>
      )}

      {selectedPet && (
          <PetModal pet={selectedPet} onClose={() => setSelectedPet(null)} />
      )}
    </Container>
  );
};

export default PetCatalog;
