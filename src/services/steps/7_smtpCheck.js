const net = require('net');
const tls = require('tls');

const checkSmtp = (mxRecord, email, senderDomain = 'mitrar886@gmail.com') => {
    return new Promise((resolve) => {
        // Try alternate ports instead of 25
        const ports = [25, 587, 465];
        let currentPortIndex = 0;
        
        const tryNextPort = () => {
            if (currentPortIndex >= ports.length) {
                return resolve(null); // Unknown / Timeout
            }
            
            const port = ports[currentPortIndex];
            currentPortIndex++;
            
            let socket;
            if (port === 465) {
                // Port 465 uses implicit TLS/SSL
                socket = tls.connect(port, mxRecord.exchange, { rejectUnauthorized: false });
            } else {
                // Port 587 starts as plain text
                socket = net.createConnection(port, mxRecord.exchange);
            }

            socket.setTimeout(5000); // 5 second timeout

            let step = 0;
            let responseBuffer = '';

            socket.on('data', (data) => {
                responseBuffer += data.toString();
                
                // Wait until we have a complete line
                if (!responseBuffer.endsWith('\r\n') && !responseBuffer.endsWith('\n')) {
                    return;
                }
                
                const response = responseBuffer;
                responseBuffer = '';

                // Simple state machine for SMTP protocol
                if (step === 0 && response.startsWith('220')) {
                    socket.write(`HELO ${senderDomain}\r\n`);
                    step++;
                } else if (step === 1 && response.startsWith('250')) {
                    socket.write(`MAIL FROM:<noreply@${senderDomain}>\r\n`);
                    step++;
                } else if (step === 2 && response.startsWith('250')) {
                    socket.write(`RCPT TO:<${email}>\r\n`);
                    step++;
                } else if (step === 3) {
                    socket.write('QUIT\r\n');
                    if (response.startsWith('250')) {
                        resolve(true);
                    } else if (response.startsWith('550')) {
                        resolve(false);
                    } else {
                        // Greylisted, or requires authentication on this port
                        resolve(null);
                    }
                } else {
                    if (socket.writable) socket.end();
                    tryNextPort(); // Failed on this port, try next
                }
            });

            socket.on('error', () => {
                socket.destroy();
                tryNextPort();
            });

            socket.on('timeout', () => {
                socket.destroy();
                tryNextPort();
            });
        };
        
        tryNextPort();
    });
};

module.exports = async (context) => {
    if (!context.mxRecords || context.mxRecords.length === 0) return;

    for (const mx of context.mxRecords) {
        const result = await checkSmtp(mx, context.email);
        
        if (result === true) {
            context.smtpValid = true;
            return;
        } else if (result === false) {
            context.smtpValid = false;
            context.status = 'invalid';
            return;
        }
    }
    
    // If we exhaust all MX records and ports and couldn't get a definitive true/false
    context.smtpValid = null; // Unknown
};
