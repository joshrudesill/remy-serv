const axios = require("axios");
const dotenv = require("dotenv");

dotenv.config();

/**
 * Get user information from Auth0's /userinfo endpoint
 * This requires the access token to have the 'openid profile email' scopes
 * @param {string} accessToken - The user's access token
 * @returns {Promise<object>} User information
 */
const getUserInfoFromToken = async (accessToken) => {
  try {
    const response = await axios.get(
      `https://${process.env.AUTH0_DOMAIN}/userinfo`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Error fetching user info from /userinfo:",
      error.response?.data || error.message
    );
    throw new Error(`Failed to fetch user info: ${error.message}`);
  }
};

module.exports = {
  getUserInfoFromToken,
};
