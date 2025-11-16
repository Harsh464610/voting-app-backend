import mongoose from "mongoose";

const electionSchema = new mongoose.Schema({
    electionName: {
        type: String,
        required: true,
        trim: true, 
    },
    start: {
        type: Date,
        required: true,
    },
    end: {
        type: Date,
        required: true,
    },
    candidates: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "User",
        required: true,
    },
    state: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "State",
        required: true,
    },
    count: {
        type: Number,
        default: 0,
        select: false,
    }
}, { timestamps: true });

export const Election = mongoose.model("Election", electionSchema);
