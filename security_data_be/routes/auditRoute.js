import express from "express";
import auditController from "../controllers/auditController.js";
// import { requireSignIn, isAdmin } from "../middlewares/authMiddleware.js"; 


const router = express.Router();


router.get("/", auditController.getLogs);

export default router;
