const riskScoring = require('./9_riskScoring');

module.exports = (context) => {
    // Ensure risk score is calculated even if we short-circuited
    riskScoring(context);

    // Determine the final status based on the pipeline context
    if (context.status !== 'unknown') {
        // If status was already explicitly set (e.g., 'invalid' in earlier steps)
    } else if (!context.isValidSyntax || !context.hasDomain || context.smtpValid === false) {
        context.status = 'invalid';
    } else if (context.isDisposable || context.isRoleAccount || context.isCatchAll) {
        context.status = 'risky';
    } else if (context.smtpValid === null) {
        context.status = 'unknown';
    } else {
        context.status = 'valid';
    }

    // We format the final output
    return {
        email: context.originalEmail,
        status: context.status,
        score: context.riskScore,
        details: {
            isValidSyntax: context.isValidSyntax,
            hasDomain: context.hasDomain,
            mxRecordsFound: context.mxRecords && context.mxRecords.length > 0,
            isDisposable: context.isDisposable,
            isRoleAccount: context.isRoleAccount,
            smtpValid: context.smtpValid,
            isCatchAll: context.isCatchAll
        }
    };
};
