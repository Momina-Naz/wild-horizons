import { getDataFromDB } from '../../database/db.js'
import { sendJSONResponse } from '../../utils/sendJSONResponse.js'
import { getDataByPathParams } from '../../utils/getDataByPathParams.js'

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    return sendJSONResponse(res, 405, {
      error: 'Method not allowed'
    })
  }

  try {
    const destinations = await getDataFromDB()
    const { continent } = req.query
    const filteredData = getDataByPathParams(destinations, 'continent', continent)
    return sendJSONResponse(res, 200, filteredData)
  } catch (error) {
    console.error('API error:', error)
    return sendJSONResponse(res, 500, {
      error: 'internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    })
  }
}
