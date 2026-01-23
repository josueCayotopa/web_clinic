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

const medicoService = {
    // Get all medicos
    getMedicos: async () => {
        try {
            const response = await axios.get(`${API_URL}/medicos`, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching medicos:', error);
            throw error;
        }
    },

    // Create a new medico
    createMedico: async (medicoData) => {
        try {
            // Note: medicoData should handle file uploads if signatures are involved (FormData needed)
            // For now assuming JSON as per current simple implementation plan, but if files are needed this needs to change to FormData
            const response = await axios.post(`${API_URL}/medicos`, medicoData, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error creating medico:', error);
            throw error;
        }
    }
};

export default medicoService;
