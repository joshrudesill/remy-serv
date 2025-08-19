const express = require("express");
const {
  getAdminMessage,
  getProtectedMessage,
  getPublicMessage,
} = require("./messages.service");
const {
  checkRequiredPermissions,
  validateAccessToken,
  getCompleteUserProfile,
  getUserInfoFromUserinfoEndpoint,
} = require("../middleware/auth0.middleware.js");
const { AdminMessagesPermissions } = require("./messages-permissions");

const messagesRouter = express.Router();

messagesRouter.get("/public", (req, res) => {
  const message = getPublicMessage();

  res.status(200).json(message);
});

messagesRouter.get("/protected", validateAccessToken, async (req, res) => {
  const message = getProtectedMessage();
  const userId = req.auth?.payload?.sub;
  const accessToken = req.auth?.token; // The raw JWT token

  if (!userId) {
    return res.status(400).json({ error: "User ID not found in token" });
  }

  try {
    // Try Method 1: Using /userinfo endpoint (simpler, requires openid scope)
    console.log("Trying /userinfo endpoint...");
    const userinfoResult = await getUserInfoFromUserinfoEndpoint(accessToken);

    if (userinfoResult) {
      console.log("User info from /userinfo:", userinfoResult);
      return res.status(200).json({
        ...message,
        user: userinfoResult,
        method: "userinfo_endpoint",
        jwtClaims: {
          userId: req.auth.payload.sub,
          availableKeys: Object.keys(req.auth.payload),
        },
      });
    }

    // Method 2: Fallback to Management API (requires M2M app setup)
    // console.log("Trying Management API...");
    // const userProfile = await getCompleteUserProfile(userId);

    // if (userProfile) {
    //   console.log("User Profile from Management API:", userProfile);
    //   return res.status(200).json({
    //     ...message,
    //     user: userProfile,
    //     method: "management_api",
    //     jwtClaims: {
    //       userId: req.auth.payload.sub,
    //       availableKeys: Object.keys(req.auth.payload),
    //     },
    //   });
    // }

    // If both methods fail, return just the JWT claims
    res.status(200).json({
      ...message,
      userId: userId,
      method: "jwt_only",
      note: "Could not fetch additional user profile. Check token scopes or Management API setup.",
      jwtClaims: req.auth.payload,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(200).json({
      ...message,
      userId: userId,
      error: "Could not fetch complete user profile",
      jwtClaims: req.auth.payload,
    });
  }
});

messagesRouter.get(
  "/admin",
  validateAccessToken,
  checkRequiredPermissions([AdminMessagesPermissions.Read]),
  (req, res) => {
    const message = getAdminMessage();

    // Access user information directly from req.auth
    console.log("Admin User - Full req.auth object:", req.auth);

    res.status(200).json({
      ...message,
      userId: req.auth?.sub,
    });
  }
);

module.exports = { messagesRouter };
