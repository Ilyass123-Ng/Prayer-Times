// api/prayer-times.js
const fetch = require('node-fetch');

module.exports = async (req, res) => {
    // Autoriser les requêtes depuis n'importe quelle origine (CORS)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    const city = "Tanger";
    const country = "Morocco";
    const date = 'today';
    const apiUrl = `https://api.aladhan.com/v1/timingsByCity/${date}?city=${city}&country=${country}&method=2`;
    
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        res.status(200).json({
            fajr: data.data.timings.Fajr,
            dhuhr: data.data.timings.Dhuhr,
            asr: data.data.timings.Asr,
            maghrib: data.data.timings.Maghrib,
            isha: data.data.timings.Isha
        });
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ 
            error: 'Failed to fetch prayer times',
            details: error.message 
        });
    }
};