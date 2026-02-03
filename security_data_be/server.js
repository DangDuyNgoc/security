import dotenv from "dotenv";
import morgan from "morgan";
import express from "express";
import cors from "cors";
import colors from "colors";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";
import keyRoute from "./routes/keyRoute.js";
import auditRoute from "./routes/auditRoute.js";
import examRoute from "./routes/examRoute.js";
import gradeRoute from "./routes/gradeRoute.js";
import internalDocumentRoute from "./routes/internalDocumentRoute.js";
import encryptionRoute from "./routes/encryptionRoute.js";

dotenv.config();

connectDB();

const app = express();

app.use(morgan("dev"));
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
    res.send("API is running....");
})

const PORT = process.env.PORT || 8080;

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/keys", keyRoute);
app.use("/api/audit", auditRoute);
app.use("/api/exams", examRoute);
app.use("/api/grades", gradeRoute);
app.use("/api/documents", internalDocumentRoute);
app.use("/api/encryption", encryptionRoute);

app.listen(PORT, () => {
    console.log(`Server in running on ${process.env.DEV_MODE} mode on port ${PORT}`.bgCyan.white);
})