import React, { useState } from 'react';
import { Search, Plus, UserPlus, Stethoscope, Hash, Award, FileCheck } from 'lucide-react';
import './Patients.css'; // Reutilizamos estilos base + añadiremos específicos si hace falta

const Medicos = () => {
    const [showModal, setShowModal] = useState(false);
    // Mock data for display
    const [medicos, setMedicos] = useState([
        { id: 1, name: 'Dr. Ivan Pareja', especialidad: 'Cardiología', cmp: '12345', rne: '54321', status: 1 },
        { id: 2, name: 'Dra. Maria Lopez', especialidad: 'Pediatría', cmp: '67890', rne: '09876', status: 1 },
    ]);

    // Form state basado en Medicos.php
    const [formData, setFormData] = useState({
        user_id: '', // Se debería seleccionar de usuarios existentes
        especialidad_id: '',
        numero_colegiatura: '', // CMP
        rne: '',
        documento_identidad: '',
        telefono: '',
        direccion: '',
        fecha_nacimiento: '',
        genero: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="patients-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h2 className="page-title">Personal Médico</h2>
                    <p className="page-subtitle">Gestión de doctores, especialidades y colegiaturas</p>
                </div>
                <button className="btn-create" onClick={() => setShowModal(true)}>
                    <UserPlus size={18} style={{ marginRight: 8 }} /> Nuevo Médico
                </button>
            </div>

            {/* Listado (Tabla provisional) */}
            <div className="table-container fade-in">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>Médico</th>
                            <th>Especialidad</th>
                            <th>CMP</th>
                            <th>RNE</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {medicos.map((medico) => (
                            <tr key={medico.id}>
                                <td className="font-bold">{medico.name}</td>
                                <td>
                                    <span className="role-tag" style={{ background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }}>
                                        {medico.especialidad}
                                    </span>
                                </td>
                                <td>{medico.cmp}</td>
                                <td>{medico.rne}</td>
                                <td>
                                    <span className={`status-badge ${medico.status === 1 ? 'active' : 'inactive'}`}>
                                        {medico.status === 1 ? 'Activo' : 'Inactivo'}
                                    </span>
                                </td>
                                <td>
                                    <div className="actions">
                                        <button className="btn-icon edit">✏️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de Registro de Médico */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content premium-modal" style={{ maxWidth: '700px' }}>
                        <div className="modal-header">
                            <h3>Registrar Nuevo Médico</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <div className="modal-body" style={{ padding: '25px' }}>
                            <form className="patient-form" style={{ padding: 0 }}>
                                <div className="form-section">
                                    <h4 style={{ marginBottom: 15, color: '#FFC107', borderBottom: '1px solid #eee', paddingBottom: 5 }}>Datos Profesionales</h4>

                                    <div className="form-group full-width">
                                        <label>Usuario del Sistema (Médico) *</label>
                                        <select name="user_id" value={formData.user_id} onChange={handleChange}>
                                            <option value="">Seleccione Usuario...</option>
                                            <option value="1">Dr. Ivan Pareja (ivan@clinic.com)</option>
                                        </select>
                                        <small style={{ color: '#6B7280' }}>El médico debe tener una cuenta de usuario creada previamente.</small>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Especialidad</label>
                                            <select name="especialidad_id" value={formData.especialidad_id} onChange={handleChange}>
                                                <option value="">General</option>
                                                <option value="1">Cardiología</option>
                                                <option value="2">Pediatría</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>CMP (Colegiatura)</label>
                                            <div className="input-icon-wrapper">
                                                <input name="numero_colegiatura" value={formData.numero_colegiatura} onChange={handleChange} placeholder="12345" />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label>RNE (Especialista)</label>
                                            <input name="rne" value={formData.rne} onChange={handleChange} placeholder="54321" />
                                        </div>
                                    </div>

                                    <h4 style={{ marginBottom: 15, marginTop: 25, color: '#374151', borderBottom: '1px solid #eee', paddingBottom: 5 }}>Datos Personales</h4>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>DNI / Documento</label>
                                            <input name="documento_identidad" value={formData.documento_identidad} onChange={handleChange} />
                                        </div>
                                        <div className="form-group">
                                            <label>Fecha Nacimiento</label>
                                            <input type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Dirección Consultorio / Casa</label>
                                        <input name="direccion" value={formData.direccion} onChange={handleChange} />
                                    </div>

                                    <h4 style={{ marginBottom: 15, marginTop: 25, color: '#374151', borderBottom: '1px solid #eee', paddingBottom: 5 }}>Archivos Digitales</h4>
                                    <div className="form-row">
                                        <div className="form-group full-width" style={{ border: '2px dashed #e5e7eb', padding: 20, textAlign: 'center', borderRadius: 8 }}>
                                            <FileCheck size={24} color="#9CA3AF" />
                                            <p style={{ margin: '5px 0', fontSize: '0.9rem', color: '#6B7280' }}>Subir Firma Digital (.png)</p>
                                            <input type="file" style={{ display: 'none' }} id="firma-upload" />
                                            <label htmlFor="firma-upload" style={{ color: '#FFC107', cursor: 'pointer', textDecoration: 'underline' }}>Seleccionar archivo</label>
                                        </div>
                                        <div className="form-group full-width" style={{ border: '2px dashed #e5e7eb', padding: 20, textAlign: 'center', borderRadius: 8 }}>
                                            <Award size={24} color="#9CA3AF" />
                                            <p style={{ margin: '5px 0', fontSize: '0.9rem', color: '#6B7280' }}>Subir Sello (.png)</p>
                                            <input type="file" style={{ display: 'none' }} id="sello-upload" />
                                            <label htmlFor="sello-upload" style={{ color: '#FFC107', cursor: 'pointer', textDecoration: 'underline' }}>Seleccionar archivo</label>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                            <button className="btn-save">Guardar Médico</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Medicos;
