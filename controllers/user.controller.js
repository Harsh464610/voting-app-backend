import { User, State, Election, Vote } from "../models/index.js";
import { asyncHandler, ErrorHandler, ApiResponse, uploadCloudinary, deleteCloudinary } from "../helper/index.js";

export const updateUserProfile = asyncHandler(async(req, res, next) =>
{
    const {firstName, lastName, age, address, mobileNumber, state } = req.body;
    let stateExist = null;
    const updateOption = {};

    if(firstName) updateOption.firstName = firstName;
    if(lastName) updateOption.lastName = lastName;
    if(age) updateOption.age = age;
    if(address) updateOption.address = address;
    if(mobileNumber) updateOption.mobileNumber = mobileNumber;
    if(state) {
        stateExist = await State.findOne({_id: state});
        if(!stateExist) return next(new ErrorHandler(400, "State not found"));
        updateOption.state = stateExist._id;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateOption, {new: true}).select("-password");
    return res.status(200).json(new ApiResponse(200, "User updated successfully", user));
});

export const updateCandidateProfile = asyncHandler(async(req, res, next) => {
    const {partyName} = req.body;
    // let stateExist = null;

    const updateOption = {}; 
    if(partyName) updateOption.partyName = partyName;
    // if(state) {
    //     stateExist = await State.findOne({_id: state});
    //     if(!stateExist) return next(new ErrorHandler(400, "State not found"));
    //     updateOption.state = stateExist._id;
    // }

    const user = await User.findByIdAndUpdate(req.user._id, updateOption, {new: true}).select("-password");
    return res.status(200).json(new ApiResponse(200, "Candidate profile updated successfully", user));

});

export const updateUserProfilePicture = asyncHandler(async(req, res, next) => {
    const {profilePicture} = req.files;
    const user = await User.findById(req.user._id).select("-password");
    if(!profilePicture) return next(new ErrorHandler(400, "Profile picture is required"));
    if(user.profilePicture) await deleteCloudinary(user.profilePicture);
    const result = await uploadCloudinary(profilePicture.tempFilePath);
    user.profilePicture = result.secure_url;
    await user.save();
    return res.status(200).json(new ApiResponse(200, "User profile picture updated successfully", user));
});

export const updateSymbol = asyncHandler(async(req, res, next) => {
    const {symbol} = req.files;
    if(!symbol) return next(new ErrorHandler(400, "Symbol is required"));
    const user = await User.findById(req.user._id).select("-password");

    if(user.symbol) await deleteCloudinary(user.symbol);
    const result = await uploadCloudinary(symbol.tempFilePath);
    user.symbol = result.secure_url;
    await user.save();
    return res.status(200).json(new ApiResponse(200, "Symbol updated successfully", user));
});

