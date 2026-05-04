const disposableDomains = require('disposable-email-domains');

module.exports = async (context) => {
    if (disposableDomains.includes(context.domain)) {
        context.isDisposable = true;
    }
};
