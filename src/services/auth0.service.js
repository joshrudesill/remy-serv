const { ManagementClient } = require("auth0");
const dotenv = require("dotenv");

dotenv.config();

class Auth0Service {
  constructor() {
    this.management = new ManagementClient({
      domain: process.env.AUTH0_DOMAIN,
      clientId: process.env.AUTH0_M2M_CLIENT_ID,
      clientSecret: process.env.AUTH0_M2M_CLIENT_SECRET,
      scope: "read:users read:user_idp_tokens",
    });
  }

  /**
   * Get user information by user ID
   * @param {string} userId - The user ID (sub claim from JWT)
   * @returns {Promise<object>} User information
   */
  async getUserById(userId) {
    try {
      const user = await this.management.getUser({ id: userId });
      return {
        userId: user.user_id,
        email: user.email,
        name: user.name,
        nickname: user.nickname,
        picture: user.picture,
        emailVerified: user.email_verified,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        // Add other fields you need
        metadata: {
          app: user.app_metadata,
          user: user.user_metadata,
        },
      };
    } catch (error) {
      console.error("Error fetching user from Auth0:", error);
      throw new Error(`Failed to fetch user information: ${error.message}`);
    }
  }

  /**
   * Get multiple users by their IDs
   * @param {string[]} userIds - Array of user IDs
   * @returns {Promise<object[]>} Array of user information
   */
  async getUsersByIds(userIds) {
    try {
      const users = await this.management.getUsers({
        search_engine: "v3",
        q: `user_id:(${userIds.map((id) => `"${id}"`).join(" OR ")})`,
      });

      return users.map((user) => ({
        userId: user.user_id,
        email: user.email,
        name: user.name,
        nickname: user.nickname,
        picture: user.picture,
        emailVerified: user.email_verified,
      }));
    } catch (error) {
      console.error("Error fetching users from Auth0:", error);
      throw new Error(`Failed to fetch users information: ${error.message}`);
    }
  }
}

module.exports = Auth0Service;
