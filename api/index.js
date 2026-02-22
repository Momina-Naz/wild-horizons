import { getDataFromDB } from '../database/db.js'
import { sendJSONResponse } from '../utils/sendJSONResponse.js'
import { getDataByQueryParams } from '../utils/getDataByQueryParams.js'

export default async function handler(req, res) {
  // Handle OPTIONS for CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    return sendJSONResponse(res, 405, {
      error: 'Method not allowed',
      message: 'Only GET requests are supported'
    })
  }

  try {
    const destinations = await getDataFromDB()
    const queryParams = req.query || {}
    const filteredData = getDataByQueryParams(destinations, queryParams)
    return sendJSONResponse(res, 200, filteredData)
  } catch (error) {
    console.error('API error:', error)
    return sendJSONResponse(res, 500, {
      error: 'internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    })
  }
}
