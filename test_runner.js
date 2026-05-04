const http = require('http');

const emailsToTest = [
    { email: 'john.doe@gmail.com', desc: 'Valid general email' },
    { email: 'test@google.com', desc: 'Valid well-known email' },
    { email: 'invalid-syntax-no-at', desc: 'Invalid syntax' },
    { email: 'user@thisdomaindoesnotexist999.com', desc: 'Non-existent domain' },
    { email: 'temp@mailinator.com', desc: 'Disposable email' },
    { email: 'admin@github.com', desc: 'Role-based email' },
    { email: 'support@throwawaymail.com', desc: 'Disposable + Role-based' },
    { email: 'test@@gmail.com', desc: 'Invalid syntax (double @)' },
    { email: 'random.gibberish12345@gmail.com', desc: 'SMTP reject (non-existent mailbox)' },
    { email: 'test@example.com', desc: 'No valid MX or test domain' }
];

const verifyEmail = (email) => {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ email });

        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/verify',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data)
            }
        };

        const req = http.request(options, (res) => {
            let responseBody = '';
            res.on('data', chunk => responseBody += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(responseBody);
                    resolve(parsed);
                } catch (e) {
                    resolve({ error: 'Failed to parse response' });
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.write(data);
        req.end();
    });
};

const runTests = async () => {
    console.log('Running tests...');
    const results = [];

    for (const item of emailsToTest) {
        console.log(`Testing: ${item.email} (${item.desc})...`);
        try {
            const result = await verifyEmail(item.email);
            results.push({
                Email: item.email,
                Description: item.desc,
                Status: result.status || 'ERROR',
                Score: result.score !== undefined ? result.score : 'N/A',
                Details: result.details ? JSON.stringify(result.details) : 'N/A'
            });
        } catch (error) {
            results.push({
                Email: item.email,
                Description: item.desc,
                Status: 'REQUEST_FAILED',
                Score: 'N/A',
                Details: error.message
            });
        }
    }

    console.table(results);
};

runTests();
