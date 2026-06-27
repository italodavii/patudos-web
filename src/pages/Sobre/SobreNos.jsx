import React from 'react';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import HeroSobre from './components/HeroSobre';
import HistoriaSecao from './components/HistoriaSecao';
import Pilares from './components/Pilares';

// Import das imagens
import imgHistoria1 from '../../assets/branding/historia-1.jpg';
import imgHistoria2 from '../../assets/branding/historia-2.jpg';

const SobreNos = () => {
  return (
    <>
      <Navbar />
      <main className="sobre-nos">
        <HeroSobre />
        
        {/* Seção 1: Onde tudo começou */}
        <HistorySection 
          ano="Desde 2015"
          titulo="Onde tudo começou"
          imagem={imgHistoria1}
          legenda="O primeiro resgate"
        >
          <p>A Patudos da Rua nasceu de um desafio urgente: auxiliar uma acumuladora de animais em nossa cidade. A fundadora <strong>Ana Piercing</strong>, junto a um grupo de protetoras, percebeu que Joinville precisava de uma voz mais forte para os animais desamparados.</p>
          <p>O que era para ser um apoio pontual, tornou-se uma missão de vida. Começamos pequenos, mas com a convicção de que cada vida importa.</p>
        </HistorySection>

        {/* Seção 2: Reversa (Imagem na esquerda no desktop) */}
        <HistorySection 
          titulo="Mais que resgate, dignidade"
          imagem={imgHistoria2}
          legenda="Reabilitação e Carinho"
          reverse
        >
          <p>Hoje, nossa atuação é completa. Não apenas retiramos das ruas; nós reabilitamos. Oferecemos <strong>cuidados médicos, castração, vacinação e chipagem</strong>.</p>
          <p>Nosso foco principal é a <strong>adoção responsável</strong>. Educamos a comunidade sobre os direitos dos animais e o compromisso que é ter um novo membro na família.</p>
        </HistorySection>

        <Pilares />
      </main>
      <Footer />
    </>
  );
};

export default SobreNos;