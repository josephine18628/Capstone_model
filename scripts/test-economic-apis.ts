/**
 * Test script for Economic APIs (WTO, World Bank, IMF)
 * 
 * Run with: npx tsx scripts/test-economic-apis.ts
 * Or: ts-node scripts/test-economic-apis.ts
 */

import { EconomicAPIClient } from '../lib/economic-apis'

async function testWTO() {
  console.log('\n=== Testing WTO API ===')
  try {
    const result = await EconomicAPIClient.searchWTO('trade', {
      limit: 5
    })
    console.log('WTO Result:', {
      source: result.source,
      totalCount: result.totalCount,
      dataPoints: result.data.length,
      error: result.error,
      sampleData: result.data.slice(0, 2)
    })
  } catch (error) {
    console.error('WTO Test Error:', error)
  }
}

async function testWorldBank() {
  console.log('\n=== Testing World Bank Data360 API ===')
  try {
    const result = await EconomicAPIClient.searchWorldBank({
      datasetId: 'WB_GS',
      indicatorId: 'WB_GS_FIN15_T_A',
      limit: 5
    })
    console.log('World Bank Result:', {
      source: result.source,
      totalCount: result.totalCount,
      dataPoints: result.data.length,
      error: result.error,
      sampleData: result.data.slice(0, 2)
    })
  } catch (error) {
    console.error('World Bank Test Error:', error)
  }
}

async function testIMF() {
  console.log('\n=== Testing IMF API ===')
  try {
    const result = await EconomicAPIClient.searchIMF({
      database: 'IFS',
      limit: 5
    })
    console.log('IMF Result:', {
      source: result.source,
      totalCount: result.totalCount,
      dataPoints: result.data.length,
      error: result.error,
      sampleData: result.data.slice(0, 2)
    })
  } catch (error) {
    console.error('IMF Test Error:', error)
  }
}

async function testAll() {
  console.log('\n=== Testing All Economic APIs ===')
  try {
    const result = await EconomicAPIClient.searchAll({
      country: 'USA',
      limit: 3
    })
    console.log('Combined Result:', {
      totalDataPoints: result.allData.length,
      bySource: Object.keys(result.bySource).map(key => ({
        source: result.bySource[key].source,
        count: result.bySource[key].totalCount,
        error: result.bySource[key].error
      }))
    })
  } catch (error) {
    console.error('Combined Test Error:', error)
  }
}

async function runTests() {
  console.log('Starting Economic API Tests...')
  console.log('Note: Some APIs may require API keys. Check environment variables.')
  
  await testWTO()
  await testWorldBank()
  await testIMF()
  await testAll()
  
  console.log('\n=== Tests Complete ===')
}

// Run tests if executed directly
if (require.main === module) {
  runTests().catch(console.error)
}

export { testWTO, testWorldBank, testIMF, testAll }

