import { Router } from "express";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { getAllCandidates, getElections, getElectionById, createElection, addCandidatToElection, removeCandidateFromElection, castVote, fetchState } from "../controllers/vote.controller.js";
import { checkCandidateInElection, isVoter } from "../middlewares/election.middleware.js";

const router = Router();

router.get("/get-all-candidates", verifyToken, getAllCandidates);
router.get("/get-elections", verifyToken, getElections);
router.get("/get-election/:id", verifyToken, getElectionById);
router.post("/create-election", verifyToken, createElection);
router.post("/add-candidate-to-election", verifyToken, checkCandidateInElection, addCandidatToElection);
router.post("/remove-candidate-from-election", verifyToken, checkCandidateInElection, removeCandidateFromElection);
router.post("/cast-vote", verifyToken, isVoter, castVote);
router.get("/fetch-state", fetchState);

export default router;