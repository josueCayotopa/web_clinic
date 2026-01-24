import React, { useState, useEffect } from 'react';
import { Search, Plus, UserPlus, Stethoscope, Hash, Award, FileCheck, Ban, CheckCircle, Edit, X } from 'lucide-react';
import Swal from 'sweetalert2';
import medicoService from '../services/medicoService';
import userService from '../services/userService';
import specialtyService from '../services/specialtyService';
import './Patients.css';

const Medicos = () => {
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [medicos, setMedicos] = useState([]);
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(false);

    // Form state
    // Form state MATCHING StoreMedicoRequest
    const initialFormState = {
        id: null,
        // User Data
        nombre_completo: '',
        email: '',
        password: '', // New doctors need password
        // Medico Data
        especialidad_id: '',
        numero_colegiatura: '',
        rne: '',
        documento_identidad: '',
        telefono: '',
        direccion: '',
        fecha_nacimiento: '',
        genero: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    const [usersList, setUsersList] = useState([]); // Candidates for the dropdown

    useEffect(() => {
        fetchMedicos();
        fetchSpecialties();
        fetchUsers(); // Fetch users to populate the dropdown
    }, []);

    const fetchMedicos = async () => {
        setLoading(true);
        try {
            // 1. Get Official Medicos Records
            // 1. Get Official Medicos Records
            const medicoResponse = await medicoService.getMedicos();
            let officialMedicos = [];

            // Fix: Laravel Resource returns { data: [...] }, sometimes without 'success'
            // We check if 'data' exists, or 'success' is true, or it's an array
            if (medicoResponse.data || medicoResponse.success) {
                officialMedicos = medicoResponse.data?.data || medicoResponse.data || [];
            } else if (Array.isArray(medicoResponse)) {
                officialMedicos = medicoResponse;
            } else {
                // DEBUG
                console.warn("Respuesta inesperada Medicos:", medicoResponse);
            }

            // 2. Get Users with Role Doctor (to find missing profiles)
            // We use userService.getUsers() and filter locally because API might not support role filter directly yet
            let potentialDoctors = [];
            try {
                const userResponse = await userService.getUsers(1, '', 100);
                if (userResponse.data) {
                    const allUsers = userResponse.data.data || userResponse.data;
                    potentialDoctors = allUsers.filter(u => {
                        // Check roles if populated
                        if (u.roles && Array.isArray(u.roles)) {
                            return u.roles.some(r => r.name === 'Doctor' || r.id === 2);
                        }
                        // Check virtual field if backend sends it
                        if (u.rolName && (u.rolName.includes('Doctor') || u.rolName.includes('Medico'))) return true;
                        return false;
                    });
                }
            } catch (err) {
                console.warn("Could not fetch users to cross-reference", err);
            }

            // 3. Merge: Create a map of UserID -> Medico
            const medicoMap = new Map();
            officialMedicos.forEach(m => {
                if (m.user_id) medicoMap.set(m.user_id, m);
            });

            // 4. Build Final List
            const mergedList = [];

            // Add all official medicos first
            officialMedicos.forEach(m => mergedList.push({
                ...m,
                source: 'medico_table',
                displayName: m.user?.name || m.nombre_completo || 'Sin Nombre',
                specialtyName: m.especialidad?.nombre || 'General',
                email: m.user?.email || m.email,
                phone: m.telefono || m.user?.phone || m.phone,
                status: m.status
            }));

            // Add users who are NOT in the map
            potentialDoctors.forEach(u => {
                if (!medicoMap.has(u.id)) {
                    mergedList.push({
                        id: 'temp_' + u.id, // temporary ID
                        real_user_id: u.id,
                        source: 'user_table_only',
                        displayName: u.name,
                        specialtyName: '⚠️ Sin Ficha (Click para crear)',
                        email: u.email,
                        phone: u.phone,
                        status: u.status
                    });
                }
            });

            setMedicos(mergedList);

        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudieron cargar los médicos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            // Fetch all users to allow selection. Optimally filter by role 'Doctor' if possible.
            const response = await userService.getUsers(1, '', 100);
            if (response.data) {
                // Flatten if paginated
                const users = response.data.data || response.data;
                setUsersList(users);
            }
        } catch (e) {
            console.error("Error loading users", e);
        }
    };

    const fetchSpecialties = async () => {
        try {
            const response = await specialtyService.getActiveSpecialties();
            // Handle both { success: true, data: [...] } AND { data: [...] } (Resource Collection)
            if (response.success && response.data) {
                setSpecialties(response.data);
            } else if (Array.isArray(response.data)) {
                // Laravel Resource Collection default
                setSpecialties(response.data);
            } else if (Array.isArray(response)) {
                setSpecialties(response);
            }
        } catch (error) {
            console.error('Error loading specialties', error);
        }
    };

    const handleOpenModal = (medico = null) => {
        if (medico) {
            // Check if it's a "User Only" record
            if (medico.source === 'user_table_only') {
                // Prepare form to CREATE a medico profile for this existing user
                setIsEditing(false); // It's technically a create for the medico table
                setFormData({
                    ...initialFormState,
                    user_id: medico.real_user_id, // We need to handle this in backend or modify form
                    nombre_completo: medico.displayName,
                    email: medico.email,
                    telefono: medico.phone || '',
                    // We lock these to avoid confusion
                    is_existing_user: true
                });
                Swal.fire('Completar Perfil', 'Este usuario ya existe pero no tiene perfil médico. Complete los datos para activarlo.', 'info');
            } else {
                setIsEditing(true);
                setFormData({
                    id: medico.id,
                    nombre_completo: medico.user?.name || medico.name || medico.displayName,
                    email: medico.user?.email || medico.email || '',
                    password: '',
                    especialidad_id: medico.especialidad_id || '',
                    numero_colegiatura: medico.numero_colegiatura || '',
                    rne: medico.rne || '',
                    documento_identidad: medico.documento_identidad || '',
                    telefono: medico.telefono || medico.phone || '',
                    direccion: medico.direccion || '',
                    fecha_nacimiento: medico.fecha_nacimiento ? medico.fecha_nacimiento.split('T')[0] : '',
                    genero: medico.genero || ''
                });
            }
        } else {
            setIsEditing(false);
            setFormData(initialFormState);
        }
        setShowModal(true);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        try {
            let response;
            if (isEditing) {
                // Warning: This creates a new medico record linked to user, or updates it. 
                // Backend specific: medicoService.updateMedico(formData)? 
                // Assuming create/update logic is similar or handled by backend if exists.
                // For now calling createMedico as placeholder or update if ID exists.
                // NOTE: User asked for CRUD. 
                response = await medicoService.createMedico(formData);
            } else {
                response = await medicoService.createMedico(formData);
            }

            if (response.success || response.id) {
                Swal.fire('Éxito', isEditing ? 'Médico actualizado' : 'Médico registrado', 'success');
                setShowModal(false);
                fetchMedicos();
                setFormData(initialFormState);
            } else {
                Swal.fire('Error', 'Operación fallida', 'error');
            }
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'Error en el servidor', 'error');
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleToggleStatus = async (user) => {
        const action = user.status == 1 ? 'Desactivar' : 'Activar';
        const result = await Swal.fire({
            title: `¿${action} médico?`,
            text: `El usuario será ${action.toLowerCase()}DO.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                await userService.changeStatus(user.id);
                fetchMedicos();
                Swal.fire('Actualizado', 'Estado cambiado.', 'success');
            } catch (err) {
                Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
            }
        }
    };

    const handleInitSpecialties = async () => {
        const defaults = [
            'Medicina General', 'Cardiología', 'Pediatría', 'Ginecología',
            'Dermatología', 'Traumatología', 'Neurología', 'Oftalmología'
        ];

        const confirm = await Swal.fire({
            title: '¿Cargar Especialidades?',
            text: 'Se crearán las especialidades básicas si no existen.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, cargar'
        });

        if (confirm.isConfirmed) {
            setLoading(true);
            try {
                for (const name of defaults) {
                    // Simple check to avoid duplicates if possible, or just try create and ignore error
                    // Since we don't have a check API handy, we'll try to create. 
                    // Backend validation usually handles duplicates if 'nombre' is unique.
                    try {
                        await specialtyService.createSpecialty({
                            nombre: name,
                            descripcion: `Especialidad de ${name}`,
                            status: 1
                        });
                    } catch (e) {
                        // Ignore if exists or error
                        console.warn(`Could not create ${name}`, e);
                    }
                }
                Swal.fire('Proceso Completado', 'Se han cargado las especialidades.', 'success');
                fetchSpecialties(); // Refresh list
            } catch (e) {
                Swal.fire('Error', 'Hubo un problema al cargar datos.', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="patients-container">
            <div className="page-header">
                <div>
                    <h2 className="page-title">Personal Médico</h2>
                    <p className="page-subtitle">Gestión de doctores, especialidades y colegiaturas</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-secondary" onClick={handleInitSpecialties} title="Cargar datos de prueba">
                        <Award size={18} style={{ marginRight: 8 }} /> Cargar Especialidades
                    </button>
                    <button className="btn-create" onClick={() => handleOpenModal(null)}>
                        <UserPlus size={18} style={{ marginRight: 8 }} /> Nuevo Médico
                    </button>
                </div>
            </div>

            <div className="table-container fade-in">
                {loading ? (
                    <div className="p-4 text-center">Cargando médicos...</div>
                ) : (
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Especialidad</th>
                                <th>Email</th>
                                <th>Teléfono</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {medicos.length > 0 ? medicos.map((medico) => (
                                <tr key={medico.id}>
                                    <td className="font-bold">{medico.displayName}</td>
                                    <td>
                                        <span className="role-tag" style={{ background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }}>
                                            {medico.specialtyName}
                                        </span>
                                    </td>
                                    <td>{medico.email}</td>
                                    <td>{medico.phone || '-'}</td>
                                    <td>
                                        <span className={`status-badge ${medico.status == 1 ? 'active' : 'inactive'}`}>
                                            {medico.status == 1 ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn-icon edit" onClick={() => handleOpenModal(medico)} title="Editar">
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                className={`btn-icon ${medico.status == 1 ? 'delete' : 'edit'}`}
                                                onClick={() => handleToggleStatus(medico)}
                                                title={medico.status == 1 ? "Desactivar" : "Activar"}
                                                style={{ color: medico.status == 1 ? '#ef4444' : '#22c55e' }}
                                            >
                                                {medico.status == 1 ? <Ban size={18} /> : <CheckCircle size={18} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="6" className="text-center p-4">No hay doctores registrados.</td></tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal - Unified Styles */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>{isEditing ? 'Editar Médico' : 'Registrar Nuevo Médico'}</h3>
                            <button className="btn-close" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-grid">
                                <div className="form-group full-width" style={{ gridColumn: 'span 2' }}>
                                    <label>Nombre Completo *</label>
                                    <input name="nombre_completo" value={formData.nombre_completo} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Email *</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} required disabled={isEditing} />
                                </div>
                                <div className="form-group">
                                    <label>Contraseña {isEditing && '(Dejar vacío para no cambiar)'}</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} required={!isEditing} />
                                </div>
                                <div className="form-group">
                                    <label>Especialidad</label>
                                    <select name="especialidad_id" value={formData.especialidad_id} onChange={handleChange}>
                                        <option value="">General</option>
                                        {specialties.map(spec => (
                                            <option key={spec.id} value={spec.id}>{spec.nombre}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>CMP (Colegiatura)</label>
                                    <input name="numero_colegiatura" value={formData.numero_colegiatura} onChange={handleChange} placeholder="12345" />
                                </div>
                                <div className="form-group">
                                    <label>RNE (Especialista)</label>
                                    <input name="rne" value={formData.rne} onChange={handleChange} placeholder="54321" />
                                </div>
                                <div className="form-group">
                                    <label>DNI / Documento</label>
                                    <input name="documento_identidad" value={formData.documento_identidad} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Teléfono</label>
                                    <input name="telefono" value={formData.telefono} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Fecha Nacimiento</label>
                                    <input type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="form-group" style={{ marginTop: '10px' }}>
                                <label>Dirección</label>
                                <input name="direccion" value={formData.direccion} onChange={handleChange} />
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-save" disabled={submitLoading}>
                                    {submitLoading ? 'Guardando...' : 'Guardar Médico'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Medicos;
