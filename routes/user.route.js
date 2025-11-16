import { Router } from "express";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { updateUserProfile, updateCandidateProfile, updateUserProfilePicture, updateSymbol } from "../controllers/user.controller.js";
const router = Router();

router.put("/update-profile", verifyToken, updateUserProfile);
router.put("/update-candidate-profile", verifyToken, updateCandidateProfile);
router.put("/update-user-profile-picture", verifyToken, updateUserProfilePicture);
router.put("/update-symbol", verifyToken, updateSymbol);

export default router;