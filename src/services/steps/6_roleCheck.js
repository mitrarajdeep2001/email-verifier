const roles = require('../../data/roles.json');

module.exports = async (context) => {
    if (roles.includes(context.localPart)) {
        context.isRoleAccount = true;
    }
};
