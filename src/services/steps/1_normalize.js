module.exports = async (context) => {
    if (!context.email) return;
    
    // Trim spaces
    let email = context.email.trim();
    
    // Split into local part and domain
    const parts = email.split('@');
    if (parts.length === 2) {
        // Lowercase the domain, keep local part as is
        const localPart = parts[0];
        const domain = parts[1].toLowerCase();
        
        context.email = `${localPart}@${domain}`;
        context.localPart = localPart;
        context.domain = domain;
    } else {
        // It doesn't have an @ symbol, but we'll still update context.email
        context.email = email.toLowerCase();
    }
};
