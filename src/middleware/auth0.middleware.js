const {
  auth,
  claimCheck,
  InsufficientScopeError,
} = require("express-oauth2-jwt-bearer");
const dotenv = require("dotenv");
const Auth0Service = require("../services/auth0.service");
const { getUserInfoFromToken } = require("../services/userinfo.service");

dotenv.config();

// Initialize Auth0 Management API service
const auth0Service = new Auth0Service();

const validateAccessToken = auth({
  issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}`,
  audience: process.env.AUTH0_AUDIENCE,
});

const checkRequiredPermissions = (requiredPermissions) => {
  return (req, res, next) => {
    const permissionCheck = claimCheck((payload) => {
      const permissions = payload.permissions || [];

      const hasPermissions = requiredPermissions.every((requiredPermission) =>
        permissions.includes(requiredPermission)
      );

      if (!hasPermissions) {
        throw new InsufficientScopeError();
      }

      return hasPermissions;
    });

    permissionCheck(req, res, next);
  };
};

// Utility function to extract user information from the request
const getUserInfo = (req) => {
  if (!req.auth || !req.auth.payload) {
    return null;
  }

  const payload = req.auth.payload;

  return {
    userId: payload.sub,
    email: payload.email,
    name: payload.name,
    permissions: payload.permissions || [],
    // Add other claims you might need
    customClaims: {
      // Extract any custom claims you've added to your tokens
      // Example: role: payload['custom:role']
    },
    // Include all available claims for debugging
    allClaims: payload,
  };
};

// Function to get complete user profile from Auth0 Management API
const getCompleteUserProfile = async (userId) => {
  try {
    return await auth0Service.getUserById(userId);
  } catch (error) {
    console.error("Error getting user profile:", error);
    return null;
  }
};

// Function to get user info using the /userinfo endpoint
const getUserInfoFromUserinfoEndpoint = async (accessToken) => {
  try {
    return await getUserInfoFromToken(accessToken);
  } catch (error) {
    console.error("Error getting user info from /userinfo:", error);
    return null;
  }
};

module.exports = {
  validateAccessToken,
  checkRequiredPermissions,
  getUserInfo,
  getCompleteUserProfile,
  getUserInfoFromUserinfoEndpoint,
};
