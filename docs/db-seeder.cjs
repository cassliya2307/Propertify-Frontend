const fs = require('fs');

async function runSeeder() {
    console.log("--- STARTING DATABASE SEEDER ---");
    const baseUrl = 'http://localhost:8080/api/v1';
    const email = `johndoe_${Date.now()}@propertify.ng`;
    let token = '';
    let userId = '';
    let propertyId = '';
    let verificationId = '';

    async function req(method, endpoint, body = null, isMultipart = false) {
        console.log(`\n[${method}] ${endpoint}`);
        const headers = { 'Authorization': `Bearer ${token}` };
        if (!isMultipart && body) headers['Content-Type'] = 'application/json';

        try {
            const res = await fetch(`${baseUrl}${endpoint}`, {
                method,
                headers,
                body: body ? (isMultipart ? body : JSON.stringify(body)) : undefined
            });
            const text = await res.text();
            if (res.ok) {
                console.log(`✅ SUCCESS (${res.status})`);
                return text ? JSON.parse(text) : null;
            } else {
                console.log(`❌ FAILED (${res.status}): ${text}`);
                return null;
            }
        } catch (err) {
            console.log(`❌ ERROR: ${err.message}`);
            return null;
        }
    }

    const phone = `080${Math.floor(10000000 + Math.random() * 90000000)}`;
    await req('POST', '/auth/register', { email, phoneNumber: phone, password: "Password123!", firstName: "John", lastName: "Doe" });
    const loginRes = await req('POST', '/auth/login', { email, password: "Password123!" });
    if (loginRes) {
        token = loginRes.data.accessToken;
        const meRes = await req('GET', '/users/me');
        if (meRes) userId = meRes.data.id;
    }
    await req('PUT', '/users/me/profile', { firstName: "John (Updated)", lastName: "Doe", phoneNumber: "08012345678" });

    // 2. Profiles
    await req('POST', '/buyers', { budget: 15000000.0, preferredLocations: ["Lekki", "Ikoyi"] });
    await req('POST', '/sellers', { companyName: "Doe Real Estate" });

    // 3. Properties
    const propRes = await req('POST', '/properties', {
        title: "Luxury 4-Bed Duplex in Lekki",
        description: "A beautiful newly built duplex with swimming pool.",
        propertyType: "RESIDENTIAL",
        streetAddress: "12 Admiralty Way",
        city: "Lekki",
        state: "Lagos",
        estimatedValue: 150000000.0,
        bedrooms: 4,
        bathrooms: 5
    });
    if (propRes) propertyId = propRes.data.id;

    if (propertyId) {
        // Create 2nd property
        await req('POST', '/properties', {
            title: "Commercial Office Space in Victoria Island",
            description: "Spacious office environment.",
            propertyType: "COMMERCIAL",
            streetAddress: "45 Adeola Odeku",
            city: "Victoria Island",
            state: "Lagos",
            estimatedValue: 80000000.0
        });

        // Search properties
        await req('GET', '/properties/search');

        // Submit property
        await req('POST', `/properties/${propertyId}/submit`);

        // 4. Verifications
        const verifRes = await req('POST', '/verifications', { propertyId, verificationType: "FULL_VERIFICATION" });
        if (verifRes) verificationId = verifRes.data.id;
        
        // 5. Trust Scores & Reports
        await req('POST', '/trust-scores/calculate', { propertyId });
        await req('GET', `/trust-scores/property/${propertyId}`);
        await req('POST', `/reports/verification/${propertyId}`);
    }

    console.log("\n--- SEEDING COMPLETE! Check your Database! ---");
}

runSeeder();
