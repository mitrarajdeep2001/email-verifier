const dns = require('dns').promises;

module.exports = async (context) => {
    try {
        const records = await dns.resolveMx(context.domain);
        
        if (records && records.length > 0) {
            // Sort by priority, lowest number is highest priority
            context.mxRecords = records.sort((a, b) => a.priority - b.priority);
        } else {
            context.status = 'invalid';
        }
    } catch (error) {
        context.status = 'invalid';
        context.mxRecords = [];
    }
};
