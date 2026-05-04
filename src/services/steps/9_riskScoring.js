module.exports = (context) => {
    let score = 0;

    if (!context.isValidSyntax || !context.hasDomain) {
        score += 100; // Critical failure
    }

    if (context.isDisposable) {
        score += 80;
    }

    if (context.isRoleAccount) {
        score += 30;
    }

    if (context.isCatchAll) {
        score += 40;
    }

    if (context.smtpValid === false) {
        score += 100;
    } else if (context.smtpValid === null) {
        score += 50; // Unknown SMTP status adds some risk
    }

    // Cap the risk score at 100
    context.riskScore = Math.min(score, 100);
};
