import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

const getConfig = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    };
};

const roleService = {
    // Get all roles
    getRoles: async () => {
        try {
            // Según captura del usuario, la ruta es /resource/get-roles vía POST
            const response = await axios.post(`${API_URL}/resource/get-roles`, {}, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching roles:', error);
            throw error;
        }
    },

    // Create a new role
    createRole: async (roleData) => {
        try {
            const response = await axios.post(`${API_URL}/roles`, roleData, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error creating role:', error);
            throw error;
        }
    }
};

export default roleService;
