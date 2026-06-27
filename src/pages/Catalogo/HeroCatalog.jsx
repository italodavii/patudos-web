import React from "react";
import bannerPets from '../../assets/branding/banner-pets.png';

function HeroCatalog () {
    return (
        <>
            <section className="py-2">
                <div className="container pt-4 pt-md-5">
                    <div className="row">
                        <div className="col-12 col-md-11 mx-auto">
                            <img
                                src={bannerPets}
                                alt="Nossos amigos esperando por você"
                                className="img-fluid rounded shadow-sm w-100"
                            />
                        </div>
                        <div className="col-12 text-center py-4 py-md-5">
                            <hr />
                            <h2 className="fw-bold mt-3">Conheça os Patudos</h2>
                            <span className="text-muted">Encontre o companheiro ideal que está à espera de um lar.</span>
                        </div>
                    </div>
                </div>
                
            </section>
        </>
    );
}

export default HeroCatalog;