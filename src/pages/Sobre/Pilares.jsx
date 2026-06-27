import React from 'react';
import './Pilar.css';

const PilarCard = ({ icon, title, text }) => (
  <div className="col-md-4 mb-4">
    <div className="card h-100 border-0 shadow-sm text-center p-4 py-5">
      <div className="mb-3 text-primary">
        <i className={`fas ${icon} fa-3x`}></i>
      </div>
      <h3 className="h5 fw-bold">{title}</h3>
      <p className="text-muted mb-0">{text}</p>
    </div>
  </div>
);

const Pilares = () => {
  return (
    <section className="bg-light py-5">
      <div className="container">
        <div className="row">
          <PilarCard 
            icon="fa-heart" 
            title="Amor" 
            text="Nossa motivação diária para nunca desistir de um patudo." 
          />
          <PilarCard 
            icon="fa-eye" 
            title="Transparência" 
            text="Prestação de contas e ética em cada centavo doado." 
          />
          <PilarCard 
            icon="fa-users" 
            title="Comunidade" 
            text="União entre voluntários e doadores para transformar vidas." 
          />
        </div>
      </div>
    </section>
  );
};

export default Pilares;