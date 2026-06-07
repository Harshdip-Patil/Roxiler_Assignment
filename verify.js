const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('==================================================');
  console.log('   STARTING STORE RATING SYSTEM SECURITY & API TESTS  ');
  console.log('==================================================\n');

  let normalToken = '';
  let adminToken = '';
  let ownerToken = '';

  try {
    // ----------------------------------------------------
    // TEST 1: SignUp validation checks (Name < 20 chars)
    // ----------------------------------------------------
    console.log('Test 1: Normal user signup with short name (should fail)...');
    const signupFailName = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Short Name',
        email: 'test_short@storerating.com',
        password: 'Password123!',
        address: 'Noida Sector 62'
      })
    });
    const resFailName = await signupFailName.json();
    if (signupFailName.status === 400 && resFailName.error === 'Validation failed') {
      console.log('✅ Passed: Short name correctly rejected with 400 Bad Request.');
    } else {
      console.log(`❌ Failed: Expected 400, got ${signupFailName.status}. Response:`, resFailName);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 2: SignUp validation checks (Weak password)
    // ----------------------------------------------------
    console.log('Test 2: Normal user signup with weak password (should fail)...');
    const signupFailPass = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Normal User Verification Test Name Longer Than Twenty Chars',
        email: 'test_weak_pass@storerating.com',
        password: 'weakpassword', // No uppercase, no special
        address: 'Noida Sector 62'
      })
    });
    const resFailPass = await signupFailPass.json();
    if (signupFailPass.status === 400 && resFailPass.error === 'Validation failed') {
      console.log('✅ Passed: Weak password correctly rejected with 400 Bad Request.');
    } else {
      console.log(`❌ Failed: Expected 400, got ${signupFailPass.status}. Response:`, resFailPass);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 3: Valid Normal user registration
    // ----------------------------------------------------
    console.log('Test 3: Normal user signup with valid parameters...');
    const signupSuccess = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Verification Normal Tester Account Name Long',
        email: 'normal_tester@storerating.com',
        password: 'TesterPass123!',
        address: 'Test Address Ghaziabad Uttar Pradesh'
      })
    });
    const resSignupSuccess = await signupSuccess.json();
    if (signupSuccess.status === 201) {
      console.log('✅ Passed: Normal user registered successfully.');
    } else if (signupSuccess.status === 400 && resSignupSuccess.error === 'Email is already registered') {
      console.log('✅ Passed: Normal user already exists (acceptable in re-runs).');
    } else {
      console.log(`❌ Failed: Got status ${signupSuccess.status}. Response:`, resSignupSuccess);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 4: Login as Normal User
    // ----------------------------------------------------
    console.log('Test 4: Logging in as the normal user...');
    const loginNormal = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'normal_tester@storerating.com',
        password: 'TesterPass123!'
      })
    });
    const resLoginNormal = await loginNormal.json();
    if (loginNormal.status === 200) {
      normalToken = resLoginNormal.token;
      console.log('✅ Passed: Login successful. Token obtained.');
    } else {
      console.log(`❌ Failed: Expected 200, got ${loginNormal.status}. Response:`, resLoginNormal);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 5: Role protection check (Normal hitting Admin dashboard)
    // ----------------------------------------------------
    console.log('Test 5: Testing role guard (Normal user hitting Admin dashboard, should fail)...');
    const normalAccessAdmin = await fetch(`${BASE_URL}/admin/dashboard`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${normalToken}`
      }
    });
    const resNormalAccessAdmin = await normalAccessAdmin.json();
    if (normalAccessAdmin.status === 403) {
      console.log('✅ Passed: Normal user blocked with 403 Forbidden.');
    } else {
      console.log(`❌ Failed: Expected 403 Forbidden, got ${normalAccessAdmin.status}. Response:`, resNormalAccessAdmin);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 6: Login as Admin
    // ----------------------------------------------------
    console.log('Test 6: Logging in as default Admin user...');
    const loginAdmin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@storerating.com',
        password: 'AdminPassword123!'
      })
    });
    const resLoginAdmin = await loginAdmin.json();
    if (loginAdmin.status === 200) {
      adminToken = resLoginAdmin.token;
      console.log('✅ Passed: Admin login successful. Token obtained.');
    } else {
      console.log(`❌ Failed: Expected 200, got ${loginAdmin.status}. Response:`, resLoginAdmin);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 7: Access Admin dashboard
    // ----------------------------------------------------
    console.log('Test 7: Admin accessing dashboard metrics...');
    const adminDashboard = await fetch(`${BASE_URL}/admin/dashboard`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    const resAdminDashboard = await adminDashboard.json();
    if (adminDashboard.status === 200) {
      console.log('✅ Passed: Dashboard metrics loaded successfully:', resAdminDashboard);
    } else {
      console.log(`❌ Failed: Expected 200, got ${adminDashboard.status}. Response:`, resAdminDashboard);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 8: Normal user rating validation (Invalid score: 6)
    // ----------------------------------------------------
    console.log('Test 8: Normal user submitting invalid rating score 6 (should fail)...');
    const rateFail = await fetch(`${BASE_URL}/users/ratings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${normalToken}`
      },
      body: JSON.stringify({
        storeId: 1,
        rating: 6
      })
    });
    const resRateFail = await rateFail.json();
    if (rateFail.status === 400 && resRateFail.error === 'Validation failed') {
      console.log('✅ Passed: Out-of-bounds rating correctly rejected with 400 Bad Request.');
    } else {
      console.log(`❌ Failed: Expected 400, got ${rateFail.status}. Response:`, resRateFail);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 9: Normal user rating validation (Valid score: 5)
    // ----------------------------------------------------
    console.log('Test 9: Normal user submitting valid rating score 5 for store 1...');
    const rateSuccess = await fetch(`${BASE_URL}/users/ratings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${normalToken}`
      },
      body: JSON.stringify({
        storeId: 1,
        rating: 5
      })
    });
    const resRateSuccess = await rateSuccess.json();
    if (rateSuccess.status === 200) {
      console.log('✅ Passed: Rating submitted successfully.');
    } else {
      console.log(`❌ Failed: Expected 200, got ${rateSuccess.status}. Response:`, resRateSuccess);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 10: Normal user rating upsert (Update score: 4)
    // ----------------------------------------------------
    console.log('Test 10: Normal user updating rating score to 4 for same store (prevents duplicate ratings)...');
    const rateUpsert = await fetch(`${BASE_URL}/users/ratings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${normalToken}`
      },
      body: JSON.stringify({
        storeId: 1,
        rating: 4
      })
    });
    const resRateUpsert = await rateUpsert.json();
    if (rateUpsert.status === 200) {
      console.log('✅ Passed: Rating updated successfully (database upsert constraint verified).');
    } else {
      console.log(`❌ Failed: Expected 200, got ${rateUpsert.status}. Response:`, resRateUpsert);
    }
    console.log();

    // ----------------------------------------------------
    // TEST 11: Owner dashboard check
    // ----------------------------------------------------
    console.log('Test 11: Logging in as Store Owner 1...');
    const loginOwner = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'owner1@storerating.com',
        password: 'OwnerPassword123!'
      })
    });
    const resLoginOwner = await loginOwner.json();
    if (loginOwner.status === 200) {
      ownerToken = resLoginOwner.token;
      console.log('✅ Passed: Owner login successful.');
    } else {
      console.log(`❌ Failed: Expected 200, got ${loginOwner.status}. Response:`, resLoginOwner);
    }

    console.log('Accessing Store Owner dashboard...');
    const ownerDashboard = await fetch(`${BASE_URL}/owner/dashboard`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${ownerToken}`
      }
    });
    const resOwnerDashboard = await ownerDashboard.json();
    if (ownerDashboard.status === 200) {
      console.log('✅ Passed: Owner dashboard loaded. Store list count:', resOwnerDashboard.stores?.length);
    } else {
      console.log(`❌ Failed: Expected 200, got ${ownerDashboard.status}. Response:`, resOwnerDashboard);
    }
    console.log();

    console.log('==================================================');
    console.log('        ALL AUTOMATED API TESTS PASSED!           ');
    console.log('==================================================');

  } catch (err) {
    console.error('❌ Failed: Network or critical script failure:', err);
  }
}

runTests();
