const dns = require('dns').promises;

module.exports = async (context) => {
    try {
        // We try to resolve ANY record, but A or MX is most common
        // Using resolve() for A records, or resolveMx()
        // If domain doesn't exist, this will throw an error
        await dns.resolve(context.domain);
        context.hasDomain = true;
    } catch (error) {
        // If we fail to get A records, maybe it only has MX records (rare but possible). 
        // We'll check MX next, so if this fails, we can just mark hasDomain = false
        // Wait, actually it's better to just resolve MX if A fails.
        try {
            await dns.resolveMx(context.domain);
            context.hasDomain = true;
        } catch (mxError) {
            context.hasDomain = false;
            context.status = 'invalid';
        }
    }
};
