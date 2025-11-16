import { Router } from "express";
import { sendOTP, registerUser, loginUser, logoutUser, authMe, resetPasswordEmail, resetPassword } from "../controllers/auth.controller.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { registerSchema, loginSchema, resetPasswordSchema } from "../validations/auth.schema.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/send-otp", sendOTP);
router.post("/register", validateRequest(registerSchema), registerUser);
router.post("/login", validateRequest(loginSchema), loginUser);
router.post("/logout", logoutUser);
router.get("/me", verifyToken, authMe);
router.post("/reset-password-email", resetPasswordEmail);
router.post("/reset-password", validateRequest(resetPasswordSchema), resetPassword);

export default router;