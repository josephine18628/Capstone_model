/**
 * Test script for Economic APIs
 * Run with: node scripts/test-apis.mjs
 */

const BASE_URL = 'http://localhost:3000'

// You'll need to get a session token from your browser after logging in
// For now, we'll test without auth to see the structure
async function testAPI(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      }
    }
    
    if (body) {
      options.body = JSON.stringify(body)
    }

    console.log(`\n=== Testing ${endpoint} ===`)
    console.log(`Method: ${method}`)
    if (body) console.log(`Body:`, JSON.stringify(body, null, 2))
    
    const response = await fetch(`${BASE_URL}${endpoint}`, options)
    const data = await response.json()
    
    console.log(`Status: ${response.status}`)
    console.log(`Response:`, JSON.stringify(data, null, 2))
    
    return { success: response.ok, data, status: response.status }
  } catch (error) {
    console.error(`Error testing ${endpoint}:`, error.message)
    return { success: false, error: error.message }
  }
}

async function runTests() {
  console.log('Testing Economic APIs...')
  console.log('Note: These endpoints require authentication. You may need to login first.')
  
  // Test WTO API
  await testAPI('/api/economic/wto?q=trade&limit=5')
  
  // Test World Bank API
  await testAPI('/api/economic/world-bank?datasetId=WB_GS&indicatorId=WB_GS_FIN15_T_A&limit=5')
  
  // Test IMF API
  await testAPI('/api/economic/imf?database=IFS&limit=5')
  
  console.log('\n=== Testing with POST ===')
  
  // Test WTO API with POST
  await testAPI('/api/economic/wto', 'POST', {
    query: 'trade',
    limit: 5
  })
  
  // Test World Bank API with POST
  await testAPI('/api/economic/world-bank', 'POST', {
    datasetId: 'WB_GS',
    indicatorId: 'WB_GS_FIN15_T_A',
    limit: 5
  })
  
  // Test IMF API with POST
  await testAPI('/api/economic/imf', 'POST', {
    database: 'IFS',
    limit: 5
  })
  
  console.log('\n=== Tests Complete ===')
}

runTests().catch(console.error)

