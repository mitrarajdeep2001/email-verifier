const pipeline = require('../services/pipeline');

exports.verifyEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json({
                error: 'Please provide a valid email string in the request body.',
            });
        }

        // Run the pipeline
        const result = await pipeline.verify(email);

        return res.json(result);
    } catch (error) {
        console.error('Error in verifyController:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
