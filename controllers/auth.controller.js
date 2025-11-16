import { User, Otp } from "../models/index.js";
import { asyncHandler, ErrorHandler, ApiResponse, sendMail, uploadCloudinary, deleteCloudinary } from "../helper/index.js";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const sendOTP = asyncHandler(async(req, res, next) =>
{
    const { email } = req.body;
    console.log("This is the rq.body", req.body);
    
    const newOtp = Math.floor(100000 + Math.random() * 900000);
    const otpExist = await Otp.findOne({ email });
    if(otpExist) await otpExist.deleteOne();

    const otp = await Otp.create({ email, otp: newOtp });
    await otp.save();
    return res.status(200).json(new ApiResponse(200, "OTP sent successfully", otp));
});

export const registerUser = asyncHandler(async (req, res, next) => {
    const { firstName, lastName, email, voterId, otp, password, role = "voter" } = req.body;

    const userExist = await User.findOne({ email });
    if (userExist) return next(new ErrorHandler(400, "User already exists"));

    const otpExist = await Otp.findOne({ email, otp }).sort({ createdAt: -1 });
    if (!otpExist) return next(new ErrorHandler(400, "Invalid OTP"));

    const newUser = await User.create({
        firstName,
        lastName,
        email,
        password,
        voterId,
        role,
    });

    return res.status(201).json(new ApiResponse(201, "User registered successfully", newUser));
});

export const loginUser = asyncHandler(async(req, res, next) =>
{
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if(!user) return next(new ErrorHandler(400, "User not found"));

    const isPasswordCorrect = await user.isPasswordCorrect(password);
    if(!isPasswordCorrect) return next(new ErrorHandler(400, "Invalid password"));

    const token = await jwt.sign({ _id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 60 * 60 * 1000 });
    user.token = token;
    return res.status(200).json(new ApiResponse(200, "Login successful", user));
});

export const logoutUser = asyncHandler(async(req, res, next) =>{
    res.cookie("token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", maxAge: 0 });
    res.clearCookie("token");
    return res.status(200).json(new ApiResponse(200, "Logout successful"));
});

export const authMe = asyncHandler(async(req, res, next) =>{
    const user = req.user;
    console.log(user);
    const userData = await User.findById(user._id).select("-password");
    return res.status(200).json(new ApiResponse(200, "User fetched successfully", userData));
});

export const resetPasswordEmail = asyncHandler(async(req, res, next) =>{
    const { email } = req.body;
    const user = await User.findOne({ email });
    if(!user) return next(new ErrorHandler(400, "User not found"));

    const token = await uuidv4();
    user.resetPasswordExpiry = Date.now() + 10 * 60 * 1000;
    user.token = token;
    await user.save();
    await sendMail(user.email, "Reset Password", `Click <a href="${process.env.FRONTEND_URL}/reset-password?token=${token}">here</a> to reset your password`);
    return res.status(200).json(new ApiResponse(200, "Reset password token sent successfully", token));
});

export const resetPassword = asyncHandler(async(req, res, next) => {
    const {token, password} = req.body;

    const user = await User.findOne({token: token});
    if(!user) return next(new ErrorHandler(400, "User not found"));

    if(user.resetPasswordExpiry < Date.now()) return next(new ErrorHandler(400, "Reset password token expired"));

    user.password = password;
    user.token = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();
    return res.status(200).json(new ApiResponse(200, "Password reset successfully"));
});