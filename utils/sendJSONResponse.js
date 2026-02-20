export const sendJSONResponse = (res, statusCode, payload) => {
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
    
    res.statusCode = statusCode
    res.end(JSON.stringify(payload))
}