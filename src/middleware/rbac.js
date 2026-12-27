const AppError = require('../utils/AppError');

/**
 * Restricts route access to specific roles (e.g. SUPER_ADMIN, MANAGER, RECEPTIONIST, STAFF).
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
};

/**
 * Restricts route access to specific actor types ('ADMIN' or 'STAFF').
 */
const authorizeActorTypes = (...allowedTypes) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedTypes.includes(req.user.actorType)) {
      return next(new AppError('Access restricted for this account type.', 403));
    }
    return next();
  };
};

/**
 * Allows access if user has one of allowedAdminRoles OR is accessing their own resource (req.params[paramKey] === req.user.id).
 */
const authorizeSelfOrRoles = (paramKey, ...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (allowedRoles.includes(req.user.role) || req.params[paramKey] === req.user.id) {
      return next();
    }
    return next(new AppError('You do not have permission to access another user’s resource.', 403));
  };
};

module.exports = { authorizeRoles, authorizeActorTypes, authorizeSelfOrRoles };
