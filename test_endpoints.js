import axios from 'axios';

const API_URL = 'https://decs.site.eliasculqui.com/ivan_service/public/api/v1';
// Token is needed since routes are protected. I'll use a placeholder or try to login first if I had credentials, 
// but since I don't have the user's token, I'll rely on the 401 vs 404 status.
// 401 means "Route exists, but you need login" (GOOD).
// 404 means "Route does not exist" (BAD).
// 405 means "Method Not Allowed" (BAD - e.g. using GET instead of POST).

// However, I can try to login cleanly first if I use the "demo" credentials user provided earlier?
// User said: "Invalid credentials" for admin@admin.com.
// User said: "demo@email.com" / "12345678" works for them (implied by context or at least they found it).

async function testEndpoints() {
    console.log('--- Testing API Endpoints ---');

    console.log(`1. Testing GET ${API_URL}/roles ...`);
    try {
        await axios.get(`${API_URL}/roles`);
        console.log('✅ GET /roles: Success (Unexpected without token? Or maybe public?)');
    } catch (err) {
        if (err.response) {
            console.log(`ℹ️ GET /roles response: ${err.response.status} ${err.response.statusText}`);
            // If 405, it means Method Not Allowed (maybe it's POST?)
            // If 404, Not Found.
        } else {
            console.log('❌ GET /roles network error:', err.message);
        }
    }

    console.log(`2. Testing POST ${API_URL}/roles ...`);
    try {
        await axios.post(`${API_URL}/roles`);
        console.log('✅ POST /roles: Success');
    } catch (err) {
        if (err.response) {
            console.log(`ℹ️ POST /roles response: ${err.response.status} ${err.response.statusText}`);
        }
    }

    console.log(`3. Testing GET ${API_URL}/users ...`);
    try {
        await axios.get(`${API_URL}/users`);
        console.log('✅ GET /users: Success');
    } catch (err) {
        if (err.response) {
            console.log(`ℹ️ GET /users response: ${err.response.status} ${err.response.statusText}`);
        }
    }

    console.log(`4. Testing POST ${API_URL}/users ...`);
    try {
        // sending empty body
        await axios.post(`${API_URL}/users`, {});
        console.log('✅ POST /users: Success');
    } catch (err) {
        if (err.response) {
            console.log(`ℹ️ POST /users response: ${err.response.status} ${err.response.statusText}`);
        }
    }
}

testEndpoints();
