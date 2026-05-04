const normalize = require('./steps/1_normalize');
const syntaxCheck = require('./steps/2_syntaxCheck');
const domainCheck = require('./steps/3_domainCheck');
const mxLookup = require('./steps/4_mxLookup');
const disposableCheck = require('./steps/5_disposableCheck');
const roleCheck = require('./steps/6_roleCheck');
const smtpCheck = require('./steps/7_smtpCheck');
const catchAllCheck = require('./steps/8_catchAllCheck');
const finalStatus = require('./steps/10_finalStatus');

exports.verify = async (email) => {
    // Initialize context object
    const context = {
        originalEmail: email,
        email: email,
        localPart: '',
        domain: '',
        isValidSyntax: false,
        hasDomain: false,
        mxRecords: [],
        isDisposable: false,
        isRoleAccount: false,
        smtpValid: null,
        isCatchAll: false,
        riskScore: 0,
        status: 'unknown'
    };

    try {
        await normalize(context);
        
        await syntaxCheck(context);
        if (!context.isValidSyntax) {
            return finalStatus(context); // Short-circuit if syntax is bad
        }

        await domainCheck(context);
        if (!context.hasDomain) {
            return finalStatus(context); // Short-circuit if no domain
        }

        await mxLookup(context);
        if (context.mxRecords.length === 0) {
            return finalStatus(context); // Short-circuit if no MX records
        }

        await disposableCheck(context);
        await roleCheck(context);
        
        await smtpCheck(context);
        
        // Only run catch-all check if SMTP was valid, otherwise it makes no sense
        if (context.smtpValid === true) {
            await catchAllCheck(context);
        }

        return finalStatus(context);
    } catch (error) {
        console.error(`Pipeline error for ${email}:`, error);
        context.status = 'unknown';
        return context;
    }
};
