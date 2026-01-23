import React from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import './Login.css'; // Reusing Login styles for consistency

const Landing = () => {
    const navigate = useNavigate();

    return (
        <div className="login-container" style={{ flexDirection: 'column', gap: '2rem' }}>
            <div className="login-card" style={{ textAlign: 'center', padding: '3rem 2rem', maxWidth: '500px' }}>
                <div className="logo-section" style={{ marginBottom: '2rem' }}>
                    <img src={logo} alt="Dr. Ivan Pareja" className="login-logo" style={{ width: '120px', height: '120px' }} />
                    <h1 style={{
                        fontSize: '1.8rem',
                        fontWeight: '700',
                        color: '#1e293b',
                        marginTop: '1rem',
                        marginBottom: '0.5rem'
                    }}>
                        Clínica Dr. Ivan Pareja
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1rem' }}>
                        Excelencia médica y atención personalizada al alcance de tu mano.
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <button
                        onClick={() => navigate('/login')}
                        className="btn-login"
                        style={{ fontSize: '1.1rem', padding: '0.8rem' }}
                    >
                        Iniciar Sesión
                    </button>

                    <button
                        onClick={() => navigate('/register')}
                        className="btn-login"
                        style={{
                            backgroundColor: 'white',
                            color: '#0f172a',
                            border: '2px solid #e2e8f0',
                            fontSize: '1.1rem',
                            padding: '0.8rem'
                        }}
                    >
                        Registrarse
                    </button>
                </div>

                <div style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                    © 2026 Sistema Integral de Salud
                </div>
            </div>
        </div>
    );
};

export default Landing;
