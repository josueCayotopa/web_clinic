import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css'; // Reutilizamos estilos del login
import logo from '../assets/logo.png';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (formData.password !== formData.password_confirmation) {
            setError('Las contraseñas no coinciden');
            setLoading(false);
            return;
        }

        try {
            // NOTA: Según el código backend, la ruta 'users/create' está protegida por autenticación.
            // Si no tienes un usuario admin, esto podría fallar con 401 Unauthorized.
            const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
            const response = await fetch(`${API_URL}/users/create`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                    // 'Authorization': `Bearer ${token}` // Se necesitaría token si está protegida
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.status === 200 || response.ok) {
                alert('Registro exitoso. Ahora puedes iniciar sesión.');
                navigate('/login');
            } else {
                const msg = data.message || 'Error al registrarse';
                const validationErrors = data.errors ? Object.values(data.errors).flat().join(' ') : '';
                setError(validationErrors ? `${msg}: ${validationErrors}` : msg);
            }
        } catch (err) {
            console.error('Error de conexión:', err);
            setError('Error al registrar usuario.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="logo-section">
                    <img src={logo} alt="Dr. Ivan Pareja" className="login-logo" />
                    <h2 className="login-subtitle">Crear Cuenta</h2>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="name">Nombre Completo</label>
                        <input
                            type="text"
                            id="name"
                            placeholder="Juan Pérez"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Correo Electrónico</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="nombre@ejemplo.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password_confirmation">Confirmar Contraseña</label>
                        <input
                            type="password"
                            id="password_confirmation"
                            placeholder="••••••••"
                            value={formData.password_confirmation}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-login" disabled={loading}>
                        {loading ? 'Registrando...' : 'Registrarse'}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '15px' }}>
                        <Link to="/login" className="forgot-password">¿Ya tienes cuenta? Inicia Sesión</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
