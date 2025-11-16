import mongoose from "mongoose";
import {sendMail} from "../helper/index.js";


const otpSchema = new mongoose.Schema({
    email: { type: String, required: true },
    otp: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now(), expires: 10 * 60 * 1000 },
    
},{ timestamps: true });

otpSchema.pre("save", async function(next){
    // send mail for otp
    await sendMail(this.email, "OTP Verification", `Your OTP is ${this.otp}`);
    next();
});

export const Otp = mongoose.model("Otp", otpSchema);
