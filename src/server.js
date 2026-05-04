const express = require('express');
const verifyController = require('./controllers/verifyController');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Only 1 route with POST method
app.post('/api/verify', verifyController.verifyEmail);

app.listen(PORT, () => {
    console.log(`Email Verifier API is running on port ${PORT}`);
});
