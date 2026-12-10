// Economic Data APIs: WTO, World Bank Data360, and IMF
//not done tesing it out
interface EconomicDataPoint {
  id: string
  indicator: string
  value: number | string
  period: string
  country?: string
  unit?: string
  source: 'wto' | 'world-bank' | 'imf'
  metadata?: Record<string, any>
}

interface EconomicDataResult {
  data: EconomicDataPoint[]
  totalCount: number
  source: string
  error?: string
  metadata?: {
    indicator?: string
    country?: string
    period?: string
    [key: string]: any
  }
}

export class EconomicAPIClient {
  private static wtoApiKey: string | null = process.env.WTO_API_KEY || null
  private static worldBankApiKey: string | null = process.env.WORLD_BANK_API_KEY || null
  private static imfApiKey: string | null = process.env.IMF_API_KEY || null

  /**
   * WTO Global Trade Data API
   * Documentation: https://apiportal.wto.org/
   * 
   * Note: Requires API key from apiportal.wto.org
   */
  static async searchWTO(query: string, params?: {
    indicator?: string
    country?: string
    period?: string
    limit?: number
  }): Promise<EconomicDataResult> {
    try {
      const baseUrl = 'https://apiportal.wto.org/timeseries/v1/data'
      const limit = params?.limit || 10
      
      // Build query parameters
      const queryParams = new URLSearchParams()
      if (params?.indicator) queryParams.append('indicator', params.indicator)
      if (params?.country) queryParams.append('reporter', params.country)
      if (params?.period) queryParams.append('period', params.period)
      queryParams.append('limit', limit.toString())
      
      // Add search query if provided
      if (query) {
        queryParams.append('q', query)
      }

      const url = `${baseUrl}?${queryParams.toString()}`
      
      const headers: HeadersInit = {
        'Accept': 'application/json',
        'User-Agent': 'Kowari/1.0 (research@kowari.com)'
      }

      // Add API key if available
      if (this.wtoApiKey) {
        headers['X-API-Key'] = this.wtoApiKey
      }

      const response = await fetch(url, { headers })

      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        if (response.status === 401) {
          throw new Error('WTO API: Authentication required. Please set WTO_API_KEY environment variable.')
        }
        throw new Error(`WTO API error: ${response.status} ${response.statusText}. ${errorText}`)
      }

      let data
      try {
        data = await response.json()
      } catch (e) {
        const text = await response.text()
        throw new Error(`WTO API: Invalid JSON response. Response: ${text.substring(0, 200)}`)
      }

      // Transform WTO response to our format
      const dataPoints: EconomicDataPoint[] = (data.data || data.results || []).map((item: any, index: number) => ({
        id: item.id || `wto_${index}`,
        indicator: item.indicator || item.name || query,
        value: item.value || item.data || 'N/A',
        period: item.period || item.year || item.date || 'Unknown',
        country: item.reporter || item.country || params?.country,
        unit: item.unit || item.measure || undefined,
        source: 'wto' as const,
        metadata: {
          ...item,
          tradeFlow: item.tradeFlow,
          partner: item.partner
        }
      }))

      return {
        data: dataPoints,
        totalCount: data.total || data.count || dataPoints.length,
        source: 'WTO Global Trade Data',
        metadata: {
          indicator: params?.indicator,
          country: params?.country,
          period: params?.period
        }
      }
    } catch (error) {
      console.error('WTO API error:', error)
      return {
        data: [],
        totalCount: 0,
        source: 'WTO Global Trade Data',
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * World Bank Data360 API
   * Documentation: https://data360.worldbank.org/
   * 
   * Example endpoint: https://data360.worldbank.org/api/v1/datasets/{datasetid}/data
   */
  static async searchWorldBank(params: {
    datasetId?: string
    indicatorId?: string
    country?: string
    period?: string
    limit?: number
  }): Promise<EconomicDataResult> {
    try {
      const datasetId = params.datasetId || 'WB_GS'
      const indicatorId = params.indicatorId || 'WB_GS_FIN15_T_A'
      const limit = params.limit || 10

      // World Bank Data360 API endpoint
      let url: string
      
      if (indicatorId) {
        // Use indicator-specific endpoint
        url = `https://data360.worldbank.org/api/v1/datasets/${datasetId}/indicators/${indicatorId}/data`
      } else {
        // Use dataset endpoint
        url = `https://data360.worldbank.org/api/v1/datasets/${datasetId}/data`
      }

      const queryParams = new URLSearchParams()
      if (params.country) queryParams.append('country', params.country)
      if (params.period) queryParams.append('period', params.period)
      queryParams.append('limit', limit.toString())

      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`
      }

      const headers: HeadersInit = {
        'Accept': 'application/json',
        'User-Agent': 'Kowari/1.0 (research@kowari.com)'
      }

      // Add API key if available
      if (this.worldBankApiKey) {
        headers['X-API-Key'] = this.worldBankApiKey
      }

      const response = await fetch(url, { headers })

      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        if (response.status === 401) {
          throw new Error('World Bank API: Authentication may be required. Please set WORLD_BANK_API_KEY environment variable if needed.')
        }
        throw new Error(`World Bank API error: ${response.status} ${response.statusText}. ${errorText}`)
      }

      let data
      try {
        data = await response.json()
      } catch (e) {
        const text = await response.text()
        throw new Error(`World Bank API: Invalid JSON response. Response: ${text.substring(0, 200)}`)
      }

      // Transform World Bank response to our format
      const dataPoints: EconomicDataPoint[] = (data.data || data.results || data.values || []).map((item: any, index: number) => ({
        id: item.id || item.indicatorId || `wb_${index}`,
        indicator: item.indicator || item.indicatorName || indicatorId,
        value: item.value || item.data || 'N/A',
        period: item.period || item.year || item.date || params.period || 'Unknown',
        country: item.country || item.countryName || params.country,
        unit: item.unit || undefined,
        source: 'world-bank' as const,
        metadata: {
          ...item,
          datasetId,
          indicatorId
        }
      }))

      return {
        data: dataPoints,
        totalCount: data.total || data.count || dataPoints.length,
        source: 'World Bank Data360',
        metadata: {
          datasetId,
          indicatorId: indicatorId,
          country: params.country,
          period: params.period
        }
      }
    } catch (error) {
      console.error('World Bank API error:', error)
      return {
        data: [],
        totalCount: 0,
        source: 'World Bank Data360',
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * IMF Data API
   * Documentation: https://data.imf.org/
   * 
   * IMF provides data through various endpoints. This implementation uses the REST API.
   */
  static async searchIMF(params: {
    database?: string
    indicator?: string
    country?: string
    period?: string
    limit?: number
  }): Promise<EconomicDataResult> {
    try {
      // IMF API base URL - common endpoints
      const database = params.database || 'IFS' // International Financial Statistics
      const limit = params.limit || 10

      // IMF REST API endpoint structure
      // Example: https://www.imf.org/external/datamapper/api/v1/{database}/{indicator}
      let url: string

      if (params.indicator) {
        url = `https://www.imf.org/external/datamapper/api/v1/${database}/${params.indicator}`
      } else {
        // Search endpoint
        url = `https://www.imf.org/external/datamapper/api/v1/${database}`
      }

      const queryParams = new URLSearchParams()
      if (params.country) queryParams.append('country', params.country)
      if (params.period) queryParams.append('period', params.period)
      queryParams.append('limit', limit.toString())

      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`
      }

      const headers: HeadersInit = {
        'Accept': 'application/json',
        'User-Agent': 'Kowari/1.0 (research@kowari.com)'
      }

      // Add API key if available
      if (this.imfApiKey) {
        headers['X-API-Key'] = this.imfApiKey
      }

      const response = await fetch(url, { headers })

      if (!response.ok) {
        const errorText = await response.text().catch(() => '')
        // IMF might return different status codes
        if (response.status === 401 || response.status === 403) {
          throw new Error('IMF API: Authentication may be required. Please set IMF_API_KEY environment variable if needed.')
        }
        
        // Try alternative endpoint format
        if (response.status === 404) {
          // Try alternative IMF data portal endpoint
          const altUrl = `https://data.imf.org/api/v1/datasets/${database}`
          try {
            const altResponse = await fetch(altUrl, { headers })
            
            if (altResponse.ok) {
              const altData = await altResponse.json()
              return this.parseIMFResponse(altData, params, database)
            }
          } catch (altError) {
            // Continue with original error
          }
        }
        
        throw new Error(`IMF API error: ${response.status} ${response.statusText}. ${errorText}`)
      }

      let data
      try {
        data = await response.json()
      } catch (e) {
        const text = await response.text()
        throw new Error(`IMF API: Invalid JSON response. Response: ${text.substring(0, 200)}`)
      }
      return this.parseIMFResponse(data, params, database)
    } catch (error) {
      console.error('IMF API error:', error)
      return {
        data: [],
        totalCount: 0,
        source: 'IMF',
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private static parseIMFResponse(data: any, params: any, database: string): EconomicDataResult {
    // IMF response structure can vary, so we handle multiple formats
    const dataPoints: EconomicDataPoint[] = []
    
    // Try different response formats
    if (Array.isArray(data)) {
      data.forEach((item: any, index: number) => {
        dataPoints.push({
          id: item.id || `imf_${index}`,
          indicator: item.indicator || item.name || params.indicator || 'Unknown',
          value: item.value || item.data || 'N/A',
          period: item.period || item.year || item.date || params.period || 'Unknown',
          country: item.country || item.countryName || params.country,
          unit: item.unit || undefined,
          source: 'imf' as const,
          metadata: {
            ...item,
            database
          }
        })
      })
    } else if (data.data) {
      // Nested data structure
      const items = Array.isArray(data.data) ? data.data : Object.values(data.data)
      items.forEach((item: any, index: number) => {
        dataPoints.push({
          id: item.id || `imf_${index}`,
          indicator: item.indicator || item.name || params.indicator || 'Unknown',
          value: item.value || item.data || 'N/A',
          period: item.period || item.year || item.date || params.period || 'Unknown',
          country: item.country || item.countryName || params.country,
          unit: item.unit || undefined,
          source: 'imf' as const,
          metadata: {
            ...item,
            database
          }
        })
      })
    } else if (typeof data === 'object') {
      // Object structure - try to extract data
      Object.entries(data).forEach(([key, value]: [string, any], index: number) => {
        if (value && typeof value === 'object' && (value.value !== undefined || value.data !== undefined)) {
          dataPoints.push({
            id: `imf_${key}_${index}`,
            indicator: key,
            value: value.value || value.data || 'N/A',
            period: value.period || value.year || value.date || params.period || 'Unknown',
            country: value.country || value.countryName || params.country,
            unit: value.unit || undefined,
            source: 'imf' as const,
            metadata: {
              ...value,
              database
            }
          })
        }
      })
    }

    return {
      data: dataPoints,
      totalCount: data.total || data.count || dataPoints.length,
      source: 'IMF',
      metadata: {
        database,
        indicator: params.indicator,
        country: params.country,
        period: params.period
      }
    }
  }

  /**
   * Search all economic data sources
   */
  static async searchAll(params: {
    query?: string
    country?: string
    period?: string
    limit?: number
  }): Promise<{
    allData: EconomicDataPoint[]
    bySource: Record<string, EconomicDataResult>
  }> {
    const [wtoResult, wbResult, imfResult] = await Promise.allSettled([
      this.searchWTO(params.query || '', {
        country: params.country,
        period: params.period,
        limit: params.limit || 5
      }),
      this.searchWorldBank({
        country: params.country,
        period: params.period,
        limit: params.limit || 5
      }),
      this.searchIMF({
        country: params.country,
        period: params.period,
        limit: params.limit || 5
      })
    ])

    const results = {
      wto: wtoResult.status === 'fulfilled' ? wtoResult.value : { data: [], totalCount: 0, source: 'WTO Global Trade Data' },
      worldBank: wbResult.status === 'fulfilled' ? wbResult.value : { data: [], totalCount: 0, source: 'World Bank Data360' },
      imf: imfResult.status === 'fulfilled' ? imfResult.value : { data: [], totalCount: 0, source: 'IMF' }
    }

    const allData = [
      ...results.wto.data,
      ...results.worldBank.data,
      ...results.imf.data
    ]

    return {
      allData,
      bySource: results
    }
  }
}

