const API_URL = 'http://localhost:8080/api/v1';

async function testSignupFlow() {
  console.log('--- Starting Registration Test Flow ---');

  const testUser = {
    email: `test_seller_${Date.now()}@example.com`,
    firstName: 'Test',
    lastName: 'Seller',
    phoneNumber: '+2348012345678',
    password: 'Password123!'
  };

  try {
    // 1. Register User
    console.log(`\n1. Registering user: ${testUser.email}`);
    const regRes = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    
    if (!regRes.ok) {
      const err = await regRes.text();
      throw new Error(`Registration failed (${regRes.status}): ${err}`);
    }
    const regData = await regRes.json();
    console.log('✅ Registration successful:', regData.data.email);

    // 2. Login User (The fix we applied to AuthContext)
    console.log(`\n2. Logging in user to obtain tokens...`);
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testUser.email, password: testUser.password })
    });

    if (!loginRes.ok) {
      const err = await loginRes.text();
      throw new Error(`Login failed (${loginRes.status}): ${err}`);
    }
    const loginData = await loginRes.json();
    const token = loginData.data.accessToken;
    console.log('✅ Login successful. Token received.');

    // 3. Create Seller Profile (The Onboarding step that was failing with 404)
    console.log(`\n3. Attempting to create Seller profile using Bearer token...`);
    const sellerRes = await fetch(`${API_URL}/sellers`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({})
    });

    if (!sellerRes.ok) {
      const err = await sellerRes.text();
      throw new Error(`Create seller failed (${sellerRes.status}): ${err}`);
    }
    const sellerData = await sellerRes.json();
    console.log('✅ Seller profile created successfully! Profile Type:', sellerData.data.role);

    // 4. Verify /users/me endpoint (The second part of the reported bug)
    console.log(`\n4. Verifying /users/me with Bearer token...`);
    const meRes = await fetch(`${API_URL}/users/me`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!meRes.ok) {
      const err = await meRes.text();
      throw new Error(`/users/me failed (${meRes.status}): ${err}`);
    }
    const meData = await meRes.json();
    console.log('✅ Profile fetched successfully! Updated roles/profileType:', {
      roles: meData.data.roles,
      profileType: meData.data.profileType
    });

    console.log('\n🎉 ALL TESTS PASSED! The 404 and 401 bugs have been fully resolved.');

  } catch (err) {
    console.error('\n❌ TEST FAILED:', err.message);
    console.log('Make sure the Spring Boot backend is running on port 8080.');
  }
}

testSignupFlow();
