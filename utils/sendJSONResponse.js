export const sendJSONResponse = (res, statusCode, payload) => {
    // Support both Node.js http.ServerResponse and Vercel's Express-like response
    const isVercelResponse = typeof res.status === 'function' && typeof res.json === 'function'
    
    res.setHeader('Content-Type', 'application/json')
    
    // CORS Configuration
    const NODE_ENV = process.env.NODE_ENV || 'development'
    const allowedOrigin = process.env.FRONTEND_URL || (NODE_ENV === 'production' ? '*' : '*')
    
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    
    // Security Headers (production only)
    if (NODE_ENV === 'production') {
        res.setHeader('X-Content-Type-Options', 'nosniff')
        res.setHeader('X-Frame-Options', 'DENY')
        res.setHeader('X-XSS-Protection', '1; mode=block')
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    }
    
    // Vercel uses Express-like response object
    if (isVercelResponse) {
        res.status(statusCode).json(payload)
    } else {
        // Node.js http.ServerResponse
        res.statusCode = statusCode
        res.end(JSON.stringify(payload))
    }
}