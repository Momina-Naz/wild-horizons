import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDataFromDB } from './database/db.js'
import { sendJSONResponse } from './utils/sendJSONResponse.js'
import { getDataByPathParams } from './utils/getDataByPathParams.js'
import { getDataByQueryParams } from './utils/getDataByQueryParams.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = process.env.PORT || 8000
const NODE_ENV = process.env.NODE_ENV || 'development'

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host}`)
    const queryObj = Object.fromEntries(urlObj.searchParams)

    // API Routes
    if (urlObj.pathname === '/api' && req.method === 'GET') {
      const destinations = await getDataFromDB()
      let filteredData = getDataByQueryParams(destinations, queryObj)
      sendJSONResponse(res, 200, filteredData)
      return

    } else if (req.url.startsWith('/api/continent') && req.method === 'GET') {
      const destinations = await getDataFromDB()
      const continent = req.url.split('/').pop()
      const filteredData = getDataByPathParams(destinations, 'continent', continent)
      sendJSONResponse(res, 200, filteredData)
      return

    } else if (req.url.startsWith('/api/country') && req.method === 'GET') {
      const destinations = await getDataFromDB()
      const country = req.url.split('/').pop()
      const filteredData = getDataByPathParams(destinations, 'country', country)
      sendJSONResponse(res, 200, filteredData)
      return

    } 
    
    // Static File Serving (for frontend)
    if (req.method === 'GET') {
      let filePath = req.url === '/' ? '/index.html' : req.url
      
      // Remove query string
      filePath = filePath.split('?')[0]
      
      // Security: prevent directory traversal
      const fullPath = path.join(__dirname, filePath)
      if (!fullPath.startsWith(__dirname)) {
        sendJSONResponse(res, 403, { error: 'Forbidden' })
        return
      }

      try {
        const content = await fs.promises.readFile(fullPath)
        const ext = path.extname(fullPath).toLowerCase()
        const contentType = {
          '.html': 'text/html',
          '.css': 'text/css',
          '.js': 'application/javascript',
          '.json': 'application/json',
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.gif': 'image/gif',
          '.svg': 'image/svg+xml',
          '.ico': 'image/x-icon',
          '.woff': 'font/woff',
          '.woff2': 'font/woff2',
          '.ttf': 'font/ttf',
          '.eot': 'application/vnd.ms-fontobject'
        }[ext] || 'application/octet-stream'
        
        res.setHeader('Content-Type', contentType)
        if (NODE_ENV === 'production') {
          res.setHeader('Cache-Control', 'public, max-age=31536000')
        }
        res.statusCode = 200
        res.end(content)
        return
      } catch (error) {
        // File not found, continue to 404 handler
      }
    }

    // 404 Handler
    sendJSONResponse(res, 404, {
      error: "not found",
      message: "The requested route does not exist"
    })

  } catch (error) {
    console.error('Server error:', error)
    sendJSONResponse(res, 500, {
      error: "internal server error",
      message: NODE_ENV === 'development' ? error.message : "An error occurred processing your request"
    })
  }
})

server.listen(PORT, () => {
  console.log(`Server running in ${NODE_ENV} mode`)
  console.log(`Connected on port: ${PORT}`)
})

// Error handling
server.on('error', (error) => {
  console.error('Server error:', error)
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please choose a different port.`)
  }
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
  process.exit(1)
})
