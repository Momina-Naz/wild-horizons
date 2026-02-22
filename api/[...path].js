import { getDataFromDB } from '../database/db.js'
import { sendJSONResponse } from '../utils/sendJSONResponse.js'
import { getDataByPathParams } from '../utils/getDataByPathParams.js'
import { getDataByQueryParams } from '../utils/getDataByQueryParams.js'

export default async function handler(req, res) {
  // Handle OPTIONS for CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    return res.status(200).end()
  }

  // Only allow GET requests
  if (req.method !== 'GET') {
    return sendJSONResponse(res, 405, {
      error: 'Method not allowed',
      message: 'Only GET requests are supported'
    })
  }

  try {
    const destinations = await getDataFromDB()
    const { path, ...queryParams } = req.query
    
    // Handle /api route (no path parameter)
    if (!path || (Array.isArray(path) && path.length === 0) || path === '') {
      const filteredData = getDataByQueryParams(destinations, queryParams)
      return sendJSONResponse(res, 200, filteredData)
    }
    
    // Convert path to array if it's a string
    const pathArray = Array.isArray(path) ? path : [path]
    
    // Handle /api/continent/:continent
    if (pathArray[0] === 'continent' && pathArray[1]) {
      const continent = decodeURIComponent(pathArray[1])
      const filteredData = getDataByPathParams(destinations, 'continent', continent)
      return sendJSONResponse(res, 200, filteredData)
    }
    
    // Handle /api/country/:country
    if (pathArray[0] === 'country' && pathArray[1]) {
      const country = decodeURIComponent(pathArray[1])
      const filteredData = getDataByPathParams(destinations, 'country', country)
      return sendJSONResponse(res, 200, filteredData)
    }
    
    // 404 for unknown routes
    return sendJSONResponse(res, 404, {
      error: 'not found',
      message: 'The requested route does not exist'
    })
  } catch (error) {
    console.error('API error:', error)
    return sendJSONResponse(res, 500, {
      error: 'internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred processing your request'
    })
  }
}
