import { asyncHandler, ErrorHandler } from "../helper/index.js";
import { Election, User, State } from "../models/index.js";
import { verifyToken } from "./auth.middleware.js";

export const checkCandidateInElection = asyncHandler(async (req, res, next) => {
    const {electionId, candidateId} = req.body;

    const electionExist = await Election.findById(electionId);
    if(!electionExist) return next(new ErrorHandler(400, "Election not found"));

    const candidateExist = await User.findById(candidateId);
    if(!candidateExist) return next(new ErrorHandler(400, "Candidate not found"));
    if(candidateExist.role !== "politician") return next(new ErrorHandler(400, "Candidate is not a politician"));
    // if(candidateExist.state._id !== electionExist.state._id) return next(new ErrorHandler(400, "Candidate is not in the same state as the election"));

    req.election = electionExist;
    req.candidate = candidateExist;
    next();
});

export const isVoter = asyncHandler(async (req, res, next) => {
    if(req.user.role !== "voter") return next(new ErrorHandler(400, "You are not a voter"));
    next();
});
