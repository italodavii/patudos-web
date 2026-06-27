import { Link } from 'react-router-dom';

const Attention = () => {

    return (
        <section
            className="py-4 my-4 rounded-4 shadow-sm"
            style={{ backgroundColor: '#fff3cd', borderLeft: '6px solid #dc3545' }}
        >
            <div className="container">
                <div className="row align-items-center g-3">

                    {/* Ícone */}
                    <div className="col-auto d-none d-md-block">
                        <i
                            className="bi bi-exclamation-triangle-fill"
                            style={{ fontSize: '3rem', color: '#dc3545' }}
                        ></i>
                    </div>

                    {/* Conteúdo */}
                    <div className="col">
                        <h5 className="fw-bold mb-1" style={{ color: '#dc3545' }}>
                            <i className="bi bi-exclamation-triangle-fill me-2 d-md-none"></i>
                            Maus-tratos animais é crime!
                        </h5>
                        <p className="mb-0 text-dark" style={{ fontSize: '0.92rem' }}>
                            A <strong>Lei 9.605/98</strong> e a <strong>Lei 14.064/2020</strong> tipificam o abuso e os
                            maus-tratos a animais domésticos como crime, com pena de até{' '}
                            <strong>5 anos de reclusão</strong>, multa e proibição de guarda de animais.
                            Se você presenciar ou suspeitar de uma situação de abuso,{' '}
                            <strong>denuncie</strong>.
                        </p>
                    </div>

                    {/* Botão */}
                    <div className="col-12 col-md-auto">
                        <Link
                            to="/denuncia"
                            className="btn fw-bold w-100"
                            style={{
                                backgroundColor: '#dc3545',
                                color: '#fff',
                                borderRadius: 'var(--border-radius-pill)',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            <i className="bi bi-megaphone-fill me-2"></i>
                            Fazer Denúncia
                        </Link>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default Attention;
