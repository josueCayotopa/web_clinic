import axios from 'axios';

const API_URL = 'https://decs.site.eliasculqui.com/ivan_service/public/api/v1';

async function debugUsers() {
    console.log('--- Debugging Users Data (Attempt 2) ---');
    try {
        const response = await axios.post(`${API_URL}/users`, {
            page: 1,
            search: '',
            per_page: 5
        });

        console.log('Status:', response.status);
        console.log('Response Keys:', Object.keys(response.data));

        if (Array.isArray(response.data)) {
            console.log('Response.data IS an array. Length:', response.data.length);
            if (response.data.length > 0) {
                console.log('Sample User:', JSON.stringify(response.data[0], null, 2));
            }
        } else if (response.data.data && Array.isArray(response.data.data)) {
            console.log('Response.data.data IS an array. Length:', response.data.data.length);
            if (response.data.data.length > 0) {
                console.log('Sample User:', JSON.stringify(response.data.data[0], null, 2));
            }
        } else {
            console.log('Unknown structure:', JSON.stringify(response.data, null, 2));
        }

    } catch (err) {
        console.error('Error:', err.message);
    }
}

debugUsers();
