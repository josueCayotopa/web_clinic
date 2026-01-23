import React, { useState } from 'react';
import './Roles.css'; // Crearemos este archivo de estilos a continuación

const Roles = () => {
    // Datos MOCK (Ficticios para diseño)
    const [roles, setRoles] = useState([
        { id: 1, name: 'Super Admin', description: 'Acceso total al sistema', status: 1 },
        { id: 2, name: 'Médico', description: 'Acceso a citas y pacientes asignados', status: 1 },
        { id: 3, name: 'Recepcionista', description: 'Gestión de citas y pagos básica', status: 1 },
        { id: 4, name: 'Paciente', description: 'Vista de historial propio', status: 0 },
    ]);

    return (
        <div className="roles-container">
            <div className="page-header">
                <h2 className="page-title">Gestión de Roles</h2>
                <button className="btn-create">
                    + Nuevo Rol
                </button>
            </div>

            <div className="table-container">
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre del Rol</th>
                            <th>Descripción</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {roles.map((role) => (
                            <tr key={role.id}>
                                <td>{role.id}</td>
                                <td className="font-bold">{role.name}</td>
                                <td>{role.description}</td>
                                <td>
                                    <span className={`status-badge ${role.status === 1 ? 'active' : 'inactive'}`}>
                                        {role.status === 1 ? 'Activo' : 'Inactivo'}
                                    </span>
                                </td>
                                <td>
                                    <div className="actions">
                                        <button className="btn-icon edit" title="Editar">✏️</button>
                                        <button className="btn-icon delete" title="Eliminar">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Roles;
