module.exports = async (context) => {
    // Standard email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (emailRegex.test(context.email)) {
        context.isValidSyntax = true;
    } else {
        context.isValidSyntax = false;
        context.status = 'invalid';
    }
};
