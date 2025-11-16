import mongoose from "mongoose";
import bcrypt from "bcrypt";


const userSchema = new mongoose.Schema(
    {
        firstName: { type: String, required: true, trim: true, },
        lastName: { type: String, required: true, trim: true, },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true},
        voterId: {
            type: String, unique: true, sparse: true,
            trim: true,
        },
        age: {
            type: Number,
            min: 17,
        },
        address: {
            type: String,
            trim: true,
        },
        profilePicture: {
            type: String,
            default: "https://via.placeholder.com/150",
        },
        password: {
            type: String,
            required: true,
            select: false,
        },
        token: {
            type: String,
        },
        familyDetails: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: "User",
        },
        resetPasswordExpiry: {
            type: Date,
        },
        mobileNumber: {
            type: String,
            unique: true,
            sparse: true,
            trim: true,
        },
        role: {
            type: String,
            enum: ['voter', 'politician'],
            default: 'voter',
            required: true,
        },
        partyName: {
            type: String,
            trim: true,

        },
        symbol: {
            type: String,

        }, 
        state: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "State",
        },
    },
    { timestamps: true });

userSchema.pre("save", async function (next) {
    if (this.isNew) this.profilePicture = `https://ui-avatars.com/api/?name=${this.firstName} ${this.lastName}`;

    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password);
}

export const User = mongoose.model("User", userSchema);