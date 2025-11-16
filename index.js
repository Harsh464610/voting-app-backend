import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import { errorResponse } from "./middlewares/errorResponse.js";
import { connectDB } from "./config/database.config.js";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import voteRoutes from "./routes/vote.route.js";

const app = express();

dotenv.config();

connectDB();
app.use(cors({
    origin: ["http://localhost:5173"],
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
app.use(fileUpload({
    useTempFiles: true,   
    tempFileDir: "./temp",
    limit: 50 * 1024 * 1024,
    limits: { fileSize: 50 * 1024 * 1024 },
}));


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/vote", voteRoutes);
app.use(errorResponse);

app.get("/", (req, res) => {
    res.send("Hello World");
});


app.listen(process.env.PORT, () => {
    console.log("Server is running on port " + "http://localhost:" + process.env.PORT);
});