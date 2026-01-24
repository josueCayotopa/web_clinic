import React, { useState, useEffect } from 'react';
import { Search, Plus, UserPlus, FileText, Phone, MapPin, Activity, Eye, Edit, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import patientService from '../services/patientService';
import './Patients.css';

const Patients = () => {
    const [activeTab, setActiveTab] = useState('personal');
    const [showModal, setShowModal] = useState(false);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        genero: '',
        tipo_seguro: ''
    });

    // ... useEffect ...

    const fetchPatients = async (search = '', currentFilters = null) => {
        setLoading(true);
        // Use passed filters or current state filters
        const activeFilters = currentFilters || filters;

        try {
            // Backend filtering is now confirmed to be available.
            // Using standard pagination size (10) and passing filters to API.
            const response = await patientService.getPatients(1, search, 10, activeFilters);
            console.log("Respuesta API Pacientes:", response);

            if (response.data || response.success) {
                // Handle Pagination (response.data.data) or Collection (response.data)
                const list = response.data?.data || response.data || [];
                setPatients(Array.isArray(list) ? list : []);
            } else {
                setPatients([]);
            }
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudieron cargar los pacientes', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        // Pass current filters to fetch
        fetchPatients(term, filters);
    };

    // Filter handlers
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const newFilters = { ...filters, [name]: value };
        setFilters(newFilters);
        // Trigger fetch immediately with new filters and current search
        fetchPatients(searchTerm, newFilters);
    };

    const clearFilters = () => {
        const resetFilters = { genero: '', tipo_seguro: '' };
        setFilters(resetFilters);
        fetchPatients(searchTerm, resetFilters);
    };

    const [formData, setFormData] = useState({
        nombres: '', apellido_paterno: '', apellido_materno: '', tipo_documento: 'DNI',
        documento_identidad: '', fecha_nacimiento: '', genero: '', grupo_sanguineo: '',
        telefono: '', celular: '', email: '', direccion: '', departamento: '',
        provincia: '', distrito: '', lugar_nacimiento: '', ocupacion: '',
        tipo_seguro: 'Particular', numero_seguro: '', alergias: '', antecedentes_personales: ''
    });

    const [selectedId, setSelectedId] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleOpenModal = (patient = null) => {
        if (patient) {
            setIsEditing(true);
            setSelectedId(patient.id);
            setFormData({
                nombres: patient.nombres || '',
                apellido_paterno: patient.apellido_paterno || '',
                apellido_materno: patient.apellido_materno || '',
                tipo_documento: patient.tipo_documento || 'DNI',
                documento_identidad: patient.documento_identidad || patient.numero_documento || '',
                fecha_nacimiento: patient.fecha_nacimiento ? patient.fecha_nacimiento.split('T')[0] : '',
                genero: patient.genero || '',
                grupo_sanguineo: patient.grupo_sanguineo || '',
                telefono: patient.telefono || '',
                celular: patient.celular || '',
                email: patient.email || '',
                direccion: patient.direccion || '',
                departamento: patient.departamento || '',
                provincia: patient.provincia || '',
                distrito: patient.distrito || '',
                lugar_nacimiento: patient.lugar_nacimiento || '',
                ocupacion: patient.ocupacion || '',
                tipo_seguro: patient.tipo_seguro || 'Particular',
                numero_seguro: patient.numero_seguro || '',
                alergias: patient.alergias || '',
                antecedentes_personales: patient.antecedentes_personales || ''
            });
        } else {
            setIsEditing(false);
            setSelectedId(null);
            setFormData({
                nombres: '', apellido_paterno: '', apellido_materno: '', tipo_documento: 'DNI',
                documento_identidad: '', fecha_nacimiento: '', genero: '', grupo_sanguineo: '',
                telefono: '', celular: '', email: '', direccion: '', departamento: '',
                provincia: '', distrito: '', lugar_nacimiento: '', ocupacion: '',
                tipo_seguro: 'Particular', numero_seguro: '', alergias: '', antecedentes_personales: ''
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        if (!formData.nombres || !formData.documento_identidad) {
            Swal.fire('Atención', 'Nombres y Documento de Identidad son obligatorios', 'warning');
            return;
        }

        try {
            setLoading(true);
            let response;
            if (isEditing && selectedId) {
                // Update
                response = await patientService.updatePatient({ ...formData, id: selectedId });
            } else {
                // Create
                response = await patientService.createPatient(formData);
            }

            if (response.success || response.id || (response.data && response.data.id)) {
                Swal.fire('Éxito', isEditing ? 'Paciente actualizado correctamente' : 'Paciente registrado correctamente', 'success');
                setShowModal(false);
                fetchPatients(searchTerm, filters); // Refresh list with current filters
            } else {
                // If backend returns success: false explicitly
                Swal.fire('Error', response.message || 'Error al guardar', 'error');
            }
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Error de conexión';
            Swal.fire('Error', msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "No podrás revertir esto",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                setLoading(true);
                const response = await patientService.deletePatient(id);
                if (response.success) {
                    Swal.fire('Eliminado', 'El paciente ha sido eliminado.', 'success');
                    fetchPatients(searchTerm, filters);
                } else {
                    Swal.fire('Error', response.message || 'No se pudo eliminar', 'error');
                }
            } catch (error) {
                console.error(error);
                Swal.fire('Error', 'Hubo un problema al eliminar', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="patients-page">
            {/* Search Bar & Filters */}
            <div className="search-bar-container fade-in" style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap', padding: '20px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', border: '1px solid #F3F4F6', marginBottom: '20px' }}>
                <div className="search-input-wrapper" style={{ flex: 1, minWidth: '300px' }}>
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, DNI o historia clínica..."
                        className="search-input"
                        value={searchTerm}
                        onChange={handleSearch}
                    />
                </div>

                <div className="filters-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <select
                        name="genero"
                        value={filters.genero}
                        onChange={handleFilterChange}
                        style={{ padding: '0 15px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: '#F9FAFB', color: '#4B5563', outline: 'none', cursor: 'pointer', fontSize: '0.9rem', height: '42px' }}
                    >
                        <option value="">Género: Todos</option>
                        <option value="M">Masculino</option>
                        <option value="F">Femenino</option>
                    </select>

                    <select
                        name="tipo_seguro"
                        value={filters.tipo_seguro}
                        onChange={handleFilterChange}
                        style={{ padding: '0 15px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: '#F9FAFB', color: '#4B5563', outline: 'none', cursor: 'pointer', fontSize: '0.9rem', height: '42px' }}
                    >
                        <option value="">Seguro: Todos</option>
                        <option value="Particular">Particular</option>
                        <option value="SIS">SIS</option>
                        <option value="EsSalud">EsSalud</option>
                        <option value="Privado">Privado</option>
                    </select>

                    {(filters.genero || filters.tipo_seguro) && (
                        <button
                            onClick={clearFilters}
                            style={{
                                padding: '0 15px',
                                background: '#FEE2E2',
                                color: '#EF4444',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 500,
                                height: '42px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                            title="Limpiar filtros"
                        >
                            <Trash2 size={16} /> Limpiar
                        </button>
                    )}
                </div>

                <div className="action-buttons" style={{ marginLeft: 'auto' }}>
                    <button
                        className="btn-create"
                        onClick={() => handleOpenModal(null)}
                        style={{
                            backgroundColor: '#4F46E5',
                            color: 'white',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontWeight: 600,
                            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
                        }}
                    >
                        <Plus size={18} /> Nuevo Paciente
                    </button>
                </div>
            </div>

            {/* Patients Table */}
            <div className="table-container fade-in">
                {loading ? (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p>Cargando pacientes de la base de datos...</p>
                    </div>
                ) : (
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Paciente</th>
                                <th>Documento</th>
                                <th>Datos</th>
                                <th>Contacto</th>
                                <th>Seguro</th>
                                <th>Registrado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.length > 0 ? patients.map((patient) => (
                                <tr key={patient.id}>
                                    <td>
                                        <div className="patient-cell" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div className="avatar-circle" style={{ width: 40, height: 40, borderRadius: '50%', background: '#E0E7FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                                {patient.nombres ? patient.nombres.charAt(0) : 'P'}
                                            </div>
                                            <div>
                                                <div className="font-bold" style={{ color: '#1F2937' }}>{patient.nombres} {patient.apellido_paterno}</div>
                                                <div className="text-muted" style={{ fontSize: '0.85em', color: '#6B7280' }}>HC: {patient.numero_historia || '-'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: 500 }}>{patient.tipo_documento || 'DNI'}</span>
                                            <span className="text-muted">{patient.numero_documento || '---'}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span>{patient.genero === 'M' ? 'Masculino' : patient.genero === 'F' ? 'Femenino' : (patient.genero || '-')}</span>
                                            <span className="text-muted" style={{ fontSize: '0.85em' }}>{patient.fecha_nacimiento || '-'}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Phone size={14} className="text-muted" />
                                                <span>{patient.celular || patient.telefono || 'Sin telf'}</span>
                                            </div>
                                            {patient.email ? (
                                                <div style={{ fontSize: '0.85em', color: '#4B5563' }}>
                                                    {patient.email}
                                                </div>
                                            ) : null}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${patient.tipo_seguro === 'SIS' ? 'active' : 'pendiente'}`}>
                                            {patient.tipo_seguro || 'Particular'}
                                        </span>
                                    </td>
                                    <td>
                                        {patient.created_at ? new Date(patient.created_at).toLocaleDateString() : '-'}
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn-icon view" title="Ver Historia"><Eye size={18} /></button>
                                            <button className="btn-icon edit" onClick={() => handleOpenModal(patient)} title="Editar"><Edit size={18} /></button>
                                            <button className="btn-icon delete" onClick={() => handleDelete(patient.id)} title="Eliminar"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                                        <div className="text-muted mb-2">No se encontraron pacientes.</div>
                                        <small>Intenta registrar uno nuevo o ajusta la búsqueda.</small>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal de Registro */}
            {
                showModal && (
                    <div className="modal-overlay">
                        <div className="modal-content premium-modal">
                            <div className="modal-header">
                                <h3>Registrar Nuevo Paciente</h3>
                                <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <div className="modal-body">
                                <div className="modal-tabs">
                                    <button className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`} onClick={() => setActiveTab('personal')}>
                                        <UserPlus size={16} /> Datos Personales
                                    </button>
                                    <button className={`tab-btn ${activeTab === 'contacto' ? 'active' : ''}`} onClick={() => setActiveTab('contacto')}>
                                        <MapPin size={16} /> Ubicación y Contacto
                                    </button>
                                    <button className={`tab-btn ${activeTab === 'medico' ? 'active' : ''}`} onClick={() => setActiveTab('medico')}>
                                        <Activity size={16} /> Datos Médicos
                                    </button>
                                </div>

                                <form className="patient-form" onSubmit={handleSubmit}>
                                    {activeTab === 'personal' && (
                                        <div className="form-section fade-in">
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Nombres *</label>
                                                    <input name="nombres" value={formData.nombres} onChange={handleChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Apellido Paterno *</label>
                                                    <input name="apellido_paterno" value={formData.apellido_paterno} onChange={handleChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Apellido Materno</label>
                                                    <input name="apellido_materno" value={formData.apellido_materno} onChange={handleChange} />
                                                </div>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Tipo Doc.</label>
                                                    <select name="tipo_documento" value={formData.tipo_documento} onChange={handleChange}>
                                                        <option value="DNI">DNI</option>
                                                        <option value="CE">Carnet Ext.</option>
                                                        <option value="PASAPORTE">Pasaporte</option>
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>N° Documento *</label>
                                                    <input name="documento_identidad" value={formData.documento_identidad} onChange={handleChange} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Fecha Nacimiento</label>
                                                    <input type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento} onChange={handleChange} />
                                                </div>
                                                <div className="form-group">
                                                    <label>Género</label>
                                                    <select name="genero" value={formData.genero} onChange={handleChange}>
                                                        <option value="">Seleccione</option>
                                                        <option value="M">Masculino</option>
                                                        <option value="F">Femenino</option>
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>Grupo Sang.</label>
                                                    <select name="grupo_sanguineo" value={formData.grupo_sanguineo} onChange={handleChange}>
                                                        <option value="">Desconocido</option>
                                                        <option value="A+">A+</option>
                                                        <option value="A-">A-</option>
                                                        <option value="B+">B+</option>
                                                        <option value="B-">B-</option>
                                                        <option value="O+">O+</option>
                                                        <option value="O-">O-</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group col-span-2">
                                                    <label>Lugar de Nacimiento</label>
                                                    <input name="lugar_nacimiento" value={formData.lugar_nacimiento} onChange={handleChange} />
                                                </div>
                                                <div className="form-group">
                                                    <label>Ocupación</label>
                                                    <input name="ocupacion" value={formData.ocupacion} onChange={handleChange} />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'contacto' && (
                                        <div className="form-section fade-in">
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Teléfono Fijo</label>
                                                    <input name="telefono" value={formData.telefono} onChange={handleChange} />
                                                </div>
                                                <div className="form-group">
                                                    <label>Celular</label>
                                                    <input name="celular" value={formData.celular} onChange={handleChange} />
                                                </div>
                                            </div>
                                            <div className="form-group full-width">
                                                <label>Email</label>
                                                <input type="email" name="email" value={formData.email} onChange={handleChange} />
                                            </div>
                                            <div className="form-group full-width">
                                                <label>Dirección</label>
                                                <input name="direccion" value={formData.direccion} onChange={handleChange} />
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Departamento</label>
                                                    <input name="departamento" value={formData.departamento} onChange={handleChange} />
                                                </div>
                                                <div className="form-group">
                                                    <label>Provincia</label>
                                                    <input name="provincia" value={formData.provincia} onChange={handleChange} />
                                                </div>
                                                <div className="form-group">
                                                    <label>Distrito</label>
                                                    <input name="distrito" value={formData.distrito} onChange={handleChange} />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'medico' && (
                                        <div className="form-section fade-in">
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>Tipo Seguro</label>
                                                    <select name="tipo_seguro" value={formData.tipo_seguro} onChange={handleChange}>
                                                        <option value="Particular">Particular</option>
                                                        <option value="SIS">SIS</option>
                                                        <option value="EsSalud">EsSalud</option>
                                                        <option value="Privado">Privado</option>
                                                    </select>
                                                </div>
                                                <div className="form-group">
                                                    <label>Num. Seguro</label>
                                                    <input name="numero_seguro" value={formData.numero_seguro} onChange={handleChange} />
                                                </div>
                                            </div>
                                            <div className="form-group full-width">
                                                <label>Alergias Conocidas</label>
                                                <textarea name="alergias" value={formData.alergias} onChange={handleChange} rows="2"></textarea>
                                            </div>
                                            <div className="form-group full-width">
                                                <label>Antecedentes Personales</label>
                                                <textarea name="antecedentes_personales" value={formData.antecedentes_personales} onChange={handleChange} rows="3"></textarea>
                                            </div>
                                        </div>
                                    )}

                                    <div className="modal-action-buttons">
                                        <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                                        <button type="submit" className="btn-save" disabled={loading}>
                                            {loading ? 'Guardando...' : 'Guardar Paciente'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};


export default Patients;
