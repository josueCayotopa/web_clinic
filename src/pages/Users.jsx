import React, { useState, useEffect } from 'react';
import './Users.css';
import { User, LogOut, Edit, Trash2 } from 'lucide-react';
import userService from '../services/userService';
import Swal from 'sweetalert2';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            // El controlador espera GET con query params según la definición de getUsers(Request $request)
            // axios.get en userService envía params correctamente.
            const response = await userService.getUsers();

            console.log("Respuesta API Users:", response);

            if (response.status === 200 && response.data) {
                setUsers(response.data);
            } else {
                // Si la respuesta es vacía o tiene otro código
                if (response.status === 204) {
                    setUsers([]);
                } else {
                    setError(response.message || 'Error al cargar usuarios');
                }
            }
        } catch (err) {
            console.error('Error fetching users:', err);
            // Mostrar error detallado para depuración
            const msg = err.response
                ? `Error ${err.response.status}: ${JSON.stringify(err.response.data)}`
                : err.message;
            setError(`Fallo de conexión: ${msg}`);
            Swal.fire('Error', `No se pudo conectar: ${msg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="users-container">
            <div className="page-header">
                <div>
                    <h2 className="page-title">Gestión de Usuarios</h2>
                    <p className="page-subtitle">Administra el acceso y roles del personal</p>
                </div>
                <button className="btn-create">
                    + Nuevo Usuario
                </button>
            </div>

            {error && <div className="error-alert">{error}</div>}

            <div className="table-container fade-in">
                {loading ? (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p>Cargando lista de usuarios...</p>
                    </div>
                ) : (
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Avatar</th>
                                <th>Nombre</th>
                                <th>Usuario</th>
                                <th>Email</th>
                                <th>Teléfono</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length > 0 ? users.map((user) => (
                                <tr key={user.id}>
                                    <td>
                                        <div className="avatar-circle">
                                            {user.avatar_url ? (
                                                <img src={user.avatar_url} alt={user.name} />
                                            ) : (
                                                <span className="initials">{user.name ? user.name.charAt(0) : 'U'}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="font-bold">{user.name}</td>
                                    <td className="text-muted">@{user.username || '-'}</td>
                                    <td>{user.email}</td>
                                    <td>{user.phone || '-'}</td>
                                    <td>
                                        <span className="role-tag">{user.rolName || 'Sin Rol'}</span>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${user.status === 1 ? 'active' : 'inactive'}`}>
                                            {user.status === 1 ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn-icon edit" title="Editar"><Edit size={18} /></button>
                                            <button className="btn-icon delete" title="Eliminar"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: 'center', padding: 40 }}>
                                        <div className="text-muted mb-2">No se encontraron usuarios registrados.</div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default Users;
