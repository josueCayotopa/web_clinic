import axios from 'axios';

const API_URL = 'https://decs.site.eliasculqui.com/ivan_service/public/api/v1';

console.log(`Testing connection to: ${API_URL}`);

async function testLogin() {
    try {
        console.log('Attempting POST to /auth/login with dummy credentials...');
        const response = await axios.post(`${API_URL}/auth/login`, {
            email: 'demo@email.com',
            password: '12345678'
        });

        console.log('Response Status:', response.status);
        console.log('Response Data:', response.data);
    } catch (error) {
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            console.log('Server Responded!');
            console.log('Status:', error.response.status); // 401 is GOOD (means route exists), 404 is BAD
            console.log('Data:', error.response.data);
        } else if (error.request) {
            // The request was made but no response was received
            console.log('No response received from server. Possible Network Error or SSL issue.');
            console.log(error.message);
        } else {
            console.log('Error setting up request:', error.message);
        }
    }
}

testLogin();
