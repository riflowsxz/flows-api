const { z } = require('zod');

/**
 * API Routes Module
 * @param {import('express').Application} app - Express app instance
 */
module.exports = function (app) {

/**
 * Count total registered routes in Express app
 * @returns {number} Total number of routes
 */
function listRoutes() {
    let anuan = app._router.stack
        .filter(layer => layer.route)
        .map(layer => ({
            method: Object.keys(layer.route.methods).join(', ').toUpperCase(),
            path: layer.route.path
        }));
     return anuan.length - 1;
}

/**
 * GET /api/status - API status endpoint
 * @returns {Object} API status information
 */
app.get('/api/status', async (req, res) => {
        try {
            // Validate response schema (optional, for development)
            const responseSchema = z.object({
                status: z.boolean(),
                result: z.object({
                    status: z.string(),
                    totalrequest: z.string(),
                    totalfitur: z.string(),
                    runtime: z.string(),
                    domain: z.string()
                })
            });

            const responseData = {
                status: true,
                result: {
                    status: 'Aktif',
                    totalrequest: global.totalreq.toString(),
                    totalfitur: `${listRoutes()}`,
                    runtime: runtime(process.uptime()),
                    domain: req.hostname
                }
            };

            // Validate before sending (akan throw error jika invalid)
            responseSchema.parse(responseData);

            res.status(200).json(responseData);
        } catch (error) {
            res.status(500).send(`Error: ${error.message}`);
        }
});
};
