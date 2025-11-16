import { asyncHandler, ErrorHandler, ApiResponse } from "../helper/index.js";
import { User, Vote, Election, State } from "../models/index.js";

export const getAllCandidates = asyncHandler(async (req, res, next) => {
    const candidates = await User.find({ role: "politician" }).populate("state");
    return res.status(200).json(new ApiResponse(200, "Candidates fetched successfully", candidates));
});

export const getElections = asyncHandler(async (req, res, next) => {

    const election = await Election.find().populate("candidates state");
    return res.status(200).json(new ApiResponse(200, "Election candidates fetched successfully", election));
});

export const getElectionById = asyncHandler(async (req, res, next) => {
    const election = await Election.findById(req.params.id).populate("candidates state") .select("+count").lean();
    
    if(!election) return next(new ErrorHandler(400, "Election not found"));
    if(election.start > new Date()) return next(new ErrorHandler(400, "Election is not start yet"));
    
    election.candidates = election.candidates.map(candidate => {
        return {
            _id: candidate._id,
            name: candidate.firstName + " " + candidate.lastName,
            symbol: candidate.symbol,
            partyName: candidate.partyName,
        };
    });
    if(election.end < new Date()) return res.status(200).json(new ApiResponse(200, "Election fetched successfully", election));

    election.count = undefined;
    return res.status(200).json(new ApiResponse(200, "Election fetched successfully", election));
});

export const createElection = asyncHandler(async (req, res, next) =>
{
    const {electionName, start, end, stateId } = req.body;
    if(start > end) return next(new ErrorHandler(400, "Start date cannot be greater than end date"));
    if( start < new Date() || end < new Date()) return next(new ErrorHandler(400, "Start or end date cannot be in the past"));
    
    const stateExist = await State.findById(stateId);
    if(!stateExist) return next(new ErrorHandler(400, "State not found"));

    const election = await Election.create({
        electionName,
        start,
        end,
        state: stateId,
    });
    return res.status(201).json(new ApiResponse(201, "Election created successfully", election));
});

export const addCandidatToElection = asyncHandler(async (req, res, next) => {

    const election = await Election.findByIdAndUpdate(req.election._id, {candidates: [...req.election.candidates, req.candidate._id]}, {new: true});
    return res.status(200).json(new ApiResponse(200, "Candidate added to election successfully", election));
});

export const removeCandidateFromElection = asyncHandler(async (req, res, next) => {
    const election = await Election.findByIdAndUpdate(req.election._id, {$pull: {candidates: req.candidate._id}}, {new: true});
    return res.status(200).json(new ApiResponse(200, "Candidate removed from election successfully", election));
});

export const castVote = asyncHandler(async (req, res, next) => {
    const {electionId, candidateId} = req.body;
    const voterId = req.user._id;
    const userState = await User.findById(voterId).populate("state");

    const electionExist = await Election.findById(electionId).populate("candidates state").select("+count");
    if(!electionExist) 
        return next(new ErrorHandler(400, "Election not found"));
    if(electionExist.start > new Date() || electionExist.end < new Date())
        return next(new ErrorHandler(400, "Election is not active"));
    if(electionExist.candidates.length === 0)
         return next(new ErrorHandler(400, "No candidates found"));
    if(electionExist.candidates.filter(can => can._id.toString() === candidateId).length === 0)
         return next(new ErrorHandler(400, "Candidate not found"));
    if(candidateId.toString() === voterId.toString())
         return next(new ErrorHandler(400, "You cannot vote for yourself"));
    if(electionExist.state._id.toString() !== userState.state._id.toString())
         return next(new ErrorHandler(400, "You cannot vote for this election"));
    
    const voteExist = await Vote.findOne({voter: voterId, election: electionId});
    if(voteExist) return next(new ErrorHandler(400, "You have already voted"));

    const vote = await Vote.create({
        voter: voterId,
        election: electionId,
        candidate: candidateId,
    });
    await Election.findByIdAndUpdate(electionId, {$inc: {count: 1}});
    return res.status(200).json(new ApiResponse(200, "Vote casted successfully", vote));
});

export const fetchState = asyncHandler(async (req, res, next) => {
    const states = await State.find();
    return res.status(200).json(new ApiResponse(200, "States fetched successfully", states));
});