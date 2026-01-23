import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import logo from '../assets/logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      // CORRECCIÓN: El backend retorna HTTP 200 incluso si hay error de credenciales (status 401 en body).
      // Verificamos si existe data.data o si el status lógico es de éxito.
      if (response.ok && data.data) {
        const responseData = data.data; // Accedemos a la data real
        localStorage.setItem('token', responseData.token);

        // Preparamos el usuario con sus roles
        const userToSave = {
          ...responseData.user,
          roles: responseData.roles,
          rolName: responseData.roles && responseData.roles[0] ? responseData.roles[0].name : 'Usuario'
        };

        localStorage.setItem('user', JSON.stringify(userToSave));

        console.log('Login exitoso:', data);
        navigate('/dashboard'); // Redirigir al panel principal
      } else {
        // Si no hay data.data, asumimos error (ej: status 401 message "Invalid credentials")
        console.warn('Login fallido:', data);
        setError(data.message || 'Credenciales incorrectas. Inténtelo de nuevo.');
      }
    } catch (err) {
      console.error('Error de conexión:', err);
      setError('Error al conectar con el servidor. Verifique su internet o la URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="logo-section">
          <img src={logo} alt="Dr. Ivan Pareja" className="login-logo" />
          <h2 className="login-subtitle">Bienvenido</h2>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Correo Electrónico</label>
            <input
              type="email"
              id="email"
              placeholder="nombre@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-footer">
            <a href="#" className="forgot-password">¿Olvidaste tu contraseña?</a>
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>

          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.95rem' }}>
            <span style={{ color: '#64748b' }}>¿No tienes una cuenta? </span>
            <span
              onClick={() => navigate('/register')}
              style={{ color: '#0f172a', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Regístrate aquí
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
