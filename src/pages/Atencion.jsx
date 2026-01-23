import React, { useState, useEffect } from 'react';
import { User, Phone, Mail, Shield, Search, Plus, Edit, Ban, CheckCircle, X } from 'lucide-react';
import userService from '../services/userService';
import Swal from 'sweetalert2';
import './Users.css'; // Reusing Users styles

const Atencion = () => {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const initialFormState = {
        id: null,
        name: '',
        email: '',
        username: '',
        phone: '',
        password: '',
        roles: [1] // Hardcoded ID 1 for Atencion
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const response = await userService.getUsers(1, '', 100);
            if (response.status === 200 && response.data) {
                const rawUsers = response.data;
                const hydratedUsers = await Promise.all(rawUsers.map(async (u) => {
                    try {
                        const detail = await userService.getUser(u.id);
                        if (detail.status === 200 && detail.roles) {
                            return { ...u, roles: detail.roles };
                        }
                        return u;
                    } catch (e) {
                        return u;
                    }
                }));

                const atencionStaff = hydratedUsers.filter(user => {
                    const hasRoleID = Array.isArray(user.roles) && user.roles.some(r => r.id == 1 || r.name?.toLowerCase().includes('atencion'));
                    const hasRoleName = user.rolName?.toLowerCase().includes('atencion');
                    return hasRoleID || hasRoleName;
                });
                setStaff(atencionStaff);
            }
        } catch (err) {
            console.error('Error loading staff:', err);
            setError('Error al cargar el personal.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (user = null) => {
        setError('');
        if (user) {
            setIsEditing(true);
            setFormData({
                id: user.id,
                name: user.name,
                email: user.email,
                username: user.username || '',
                phone: user.phone || '',
                password: '',
                roles: [1]
            });
        } else {
            setIsEditing(false);
            setFormData(initialFormState);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setFormData(initialFormState);
        setError('');
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        setError('');
        try {
            let response;
            if (isEditing) {
                response = await userService.updateUser(formData);
            } else {
                response = await userService.createUser(formData);
            }

            if (response.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: isEditing ? 'Actualizado' : 'Creado',
                    showConfirmButton: false, timer: 1500
                });
                handleCloseModal();
                loadData();
            } else {
                setError(response.message || 'Error al guardar');
            }
        } catch (err) {
            setError('Error: ' + (err.response?.data?.message || err.message));
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleToggleStatus = async (user) => {
        const action = user.status == 1 ? 'Desactivar' : 'Activar';
        const result = await Swal.fire({
            title: `¿${action} usuario?`,
            text: `El usuario será ${action.toLowerCase()}DO.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await userService.changeStatus(user.id);
                loadData();
                Swal.fire('Actualizado', 'Estado cambiado.', 'success');
            } catch (err) {
                Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
            }
        }
    };

    return (
        <div className="users-container">
            <div className="page-header">
                <div>
                    <h2 className="page-title">Atención al Cliente</h2>
                    <p className="page-subtitle">Personal encargado de recepción y citas</p>
                </div>
                <button className="btn-create" onClick={() => handleOpenModal(null)}>
                    <Plus size={18} /> Nuevo Personal
                </button>
            </div>

            {error && <div className="error-alert">{error}</div>}

            <div className="table-container fade-in">
                {loading ? (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p>Cargando personal...</p>
                    </div>
                ) : (
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Usuario</th>
                                <th>Contacto</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staff.length > 0 ? staff.map((user) => (
                                <tr key={user.id}>
                                    <td className="font-bold">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ background: '#e0e7ff', padding: '8px', borderRadius: '50%', color: '#4f46e5' }}>
                                                <User size={16} />
                                            </div>
                                            {user.name}
                                        </div>
                                    </td>
                                    <td className="text-muted">@{user.username || '-'}</td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.85rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Mail size={12} /> {user.email}</span>
                                            {user.phone && <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Phone size={12} /> {user.phone}</span>}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="role-tag">Atención al Cliente</span>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${user.status == 1 ? 'active' : 'inactive'}`}>
                                            {user.status == 1 ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn-icon edit" onClick={() => handleOpenModal(user)} title="Editar">
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                className={`btn-icon ${user.status == 1 ? 'delete' : 'edit'}`}
                                                onClick={() => handleToggleStatus(user)}
                                                title={user.status == 1 ? "Desactivar" : "Activar"}
                                                style={{ color: user.status == 1 ? '#ef4444' : '#22c55e' }}
                                            >
                                                {user.status == 1 ? <Ban size={18} /> : <CheckCircle size={18} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: 40 }}>
                                        <div className="text-muted">No se encontró personal.</div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>{isEditing ? 'Editar Personal' : 'Nuevo Personal'}</h3>
                            <button className="btn-close" onClick={handleCloseModal}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Nombre Completo</label>
                                    <input name="name" value={formData.name} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Usuario</label>
                                    <input name="username" value={formData.username} onChange={handleInputChange} />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Teléfono</label>
                                    <input name="phone" value={formData.phone} onChange={handleInputChange} />
                                </div>
                                {!isEditing && (
                                    <div className="form-group">
                                        <label>Contraseña</label>
                                        <input type="password" name="password" value={formData.password} onChange={handleInputChange} required />
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={handleCloseModal}>Cancelar</button>
                                <button type="submit" className="btn-save" disabled={submitLoading}>
                                    {submitLoading ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Atencion;
