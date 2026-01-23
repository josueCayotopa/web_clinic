import React, { useState, useEffect } from 'react';
import { Search, Plus, UserPlus, FileText, Phone, MapPin, Activity } from 'lucide-react';
import Swal from 'sweetalert2';
import patientService from '../services/patientService';
import './Patients.css';

const Patients = () => {
    const [activeTab, setActiveTab] = useState('personal');
    const [showModal, setShowModal] = useState(false);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        nombres: '',
        apellido_paterno: '',
        apellido_materno: '',
        tipo_documento: 'DNI',
        numero_documento: '',
        fecha_nacimiento: '',
        genero: '',
        grupo_sanguineo: '',
        telefono: '',
        celular: '',
        email: '',
        direccion: '',
        departamento: '',
        provincia: '',
        distrito: '',
        lugar_nacimiento: '',
        ocupacion: '',
        tipo_seguro: 'Particular',
        numero_seguro: '',
        alergias: '',
        antecedentes_personales: ''
    });

    // Cargar pacientes al iniciar
    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async (search = '') => {
        setLoading(true);
        try {
            const response = await patientService.getPatients(1, search);
            console.log("Respuesta API Pacientes:", response);

            // Adaptar según la respuesta real del backend
            if (response.success && response.data) {
                // Si viene paginado (Laravel standard response)
                if (response.data.data) {
                    setPatients(response.data.data);
                } else if (Array.isArray(response.data)) {
                    setPatients(response.data);
                } else {
                    setPatients([]);
                }
            } else {
                // Fallback por si la estructura es diferente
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
        // Debounce simple: buscar si > 2 chars o borrado completo
        if (term.length > 2 || term.length === 0) {
            fetchPatients(term);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validación básica
        if (!formData.nombres || !formData.numero_documento) {
            Swal.fire('Atención', 'Nombres y Documento son obligatorios', 'warning');
            return;
        }

        try {
            setLoading(true);
            const response = await patientService.createPatient(formData);

            if (response.success) {
                Swal.fire('Éxito', 'Paciente registrado correctamente', 'success');
                setShowModal(false);
                // Reset form
                setFormData({
                    nombres: '', apellido_paterno: '', apellido_materno: '', tipo_documento: 'DNI',
                    numero_documento: '', fecha_nacimiento: '', genero: '', grupo_sanguineo: '',
                    telefono: '', celular: '', email: '', direccion: '', departamento: '',
                    provincia: '', distrito: '', lugar_nacimiento: '', ocupacion: '',
                    tipo_seguro: 'Particular', numero_seguro: '', alergias: '', antecedentes_personales: ''
                });
                fetchPatients(); // Recargar lista
            } else {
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

    return (
        <div className="patients-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h2 className="page-title">Directorio de Pacientes</h2>
                    <p className="page-subtitle">Gestión de historias clínicas y datos personales</p>
                </div>
                <button className="btn-create" onClick={() => setShowModal(true)}>
                    <UserPlus size={18} style={{ marginRight: 8 }} /> Nuevo Paciente
                </button>
            </div>

            {/* Search Bar */}
            <div className="search-bar-container fade-in">
                <div className="search-input-wrapper">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, DNI o historia clínica..."
                        className="search-input"
                        value={searchTerm}
                        onChange={handleSearch}
                    />
                </div>
                <button className="btn-filter"><FileText size={18} /> Filtros</button>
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
                                        <div className="patient-cell">
                                            <div className="avatar-circle">
                                                {patient.nombres ? patient.nombres.charAt(0) : 'P'}
                                            </div>
                                            <div>
                                                <div className="font-bold">{patient.nombres} {patient.apellido_paterno}</div>
                                                <div className="text-muted text-sm">HC: {patient.numero_historia || '(Sin HC)'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="doc-badge">{patient.tipo_documento}: {patient.numero_documento}</span>
                                    </td>
                                    <td>
                                        <div className="text-sm">
                                            <div>{patient.genero === 'M' ? 'Masculino' : patient.genero === 'F' ? 'Femenino' : patient.genero}</div>
                                            <div className="text-muted">{patient.fecha_nacimiento}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="flex flex-col text-sm">
                                            <span><Phone size={12} style={{ display: 'inline' }} /> {patient.celular || patient.telefono || '-'}</span>
                                            {patient.email ? <span className="text-muted text-xs">{patient.email}</span> : null}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-pill ${patient.tipo_seguro === 'SIS' ? 'active' : 'pending'}`}>
                                            {patient.tipo_seguro}
                                        </span>
                                    </td>
                                    <td>
                                        {patient.created_at ? new Date(patient.created_at).toLocaleDateString() : '-'}
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn-icon view" title="Ver Historia">👁️</button>
                                            <button className="btn-icon edit" title="Editar">✏️</button>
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
            {showModal && (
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
                                                <input name="numero_documento" value={formData.numero_documento} onChange={handleChange} required />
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
            )}
        </div>
    );
};

export default Patients;
