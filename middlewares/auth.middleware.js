import { asyncHandler, ErrorHandler } from "../helper/index.js";
import jwt from "jsonwebtoken";

export const verifyToken = asyncHandler(async(req, res, next) => {
    const token = req.cookies.token;
    if(!token) return next(new ErrorHandler(401, "Unauthorized"));
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }catch(error){
        return next(new ErrorHandler(401, "Token is invalid"));
    }
});
