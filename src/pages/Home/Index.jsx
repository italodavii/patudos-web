import { useEffect, useState } from 'react'
import { Container, Row } from 'react-bootstrap'
import { getPets } from '../../services/petService.js'
import { getFeaturedEvents } from '../../services/eventService.js'

// Import de componentes
import Navbar from '../../components/Layout/Navbar.jsx'
import Footer from '../../components/Layout/Footer.jsx'
import HeroSection from '../../components/HeroSection/HeroSection.jsx'
import EventSection from '../../components/Event/EventSection.jsx'
import DogSection from '../../components/Pets/DogSection.jsx'
import CatSection from '../../components/Pets/CatSection.jsx'
import CommitmentSection from '../../components/CommitmentSection/CommitmentSection.jsx'
import PetModal from '../../components/Pets/PetModal.jsx'
import Attention from '../../components/SectionAttention/Attention.jsx'

// Novos componentes de feedback
import PetSkeleton from '../../components/Loading/PetSkeleton.jsx'
import ErrorMessage from '../../components/Loading/ErrorMessage.jsx'

import '../../styles/global.css'

const MAX_PETS_PER_CATEGORY_HOME = 4

const filtrarPorEspecie = (lista, especieAlvo) => {
  return (lista || [])
    .filter(p => p.especie?.toLowerCase().trim() === especieAlvo.toLowerCase())
    .slice(0, MAX_PETS_PER_CATEGORY_HOME);
};

function Home() {
  const [pets, setPets] = useState([])
  const [eventos, setEventos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selectedPet, setSelectedPet] = useState(null)

  const handleOpenModal = (pet) => setSelectedPet(pet);
  const handleCloseModal = () => setSelectedPet(null);

  // Centralizando o carregamento em uma única função robusta
  const loadData = async () => {
    setLoading(true);
    setError(false);

    try {
      // Promise.all executa as requisições em paralelo (mais rápido)
      const [petsRes, eventsRes] = await Promise.all([
        getPets({ status: 'disponivel', paginado: true, size: 8 }),
        getFeaturedEvents(3)
      ]);

      // Tratamento de Pets (Array puro ou Pageable do Spring)
      const listaPets = petsRes.content || (Array.isArray(petsRes) ? petsRes : []);
      setPets(listaPets);

      // Tratamento de Eventos
      setEventos(eventsRes || []);

    } catch (err) {
      console.error("Erro ao carregar dados da Home:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const listaParaFiltrar = Array.isArray(pets) ? pets : (pets?.content || []);
  const cachorros = filtrarPorEspecie(listaParaFiltrar, 'cachorro');
  const gatos = filtrarPorEspecie(listaParaFiltrar, 'gato');

  return (
    <>
      <Navbar />
      <HeroSection />

      <Container className="py-4">

        <Attention />

        {error ? (
          <ErrorMessage
            mensagem="Não conseguimos buscar nossos amigos no momento."
            retry={loadData} // Alterado para loadData para recarregar tudo
          />
        ) : (
          <>
            {/* Seção de Cachorros */}
            {loading ? (
              <div className="py-4">
                <h3 className="fw-bold mb-4">Buscando Cães...</h3>
                <Row>{[1, 2, 3, 4].map(n => <PetSkeleton key={n} />)}</Row>
              </div>
            ) : (
              <DogSection pets={cachorros} onOpenModal={handleOpenModal} />
            )}

            {/* Seção de Gatos */}
            {loading ? (
              <div className="py-4">
                <h3 className="fw-bold mb-4">Buscando Gatos...</h3>
                <Row>{[1, 2, 3, 4].map(n => <PetSkeleton key={n} />)}</Row>
              </div>
            ) : (
              <CatSection pets={gatos} onOpenModal={handleOpenModal} />
            )}

            {/* Agora a EventSection recebe os dados e o loading */}
        <EventSection eventos={eventos} loading={loading} />
          </>
        )}
      </Container>

      <CommitmentSection />
      <Footer />

      {selectedPet && (
        <PetModal
          pet={selectedPet}
          onClose={handleCloseModal}
        />
      )}
    </>
  )
}

export default Home