import express from "express";
import rateLimit from "express-rate-limit";
import { chatMessage } from "../controllers/chatController.js";

const chatRouter = express.Router();

const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

chatRouter.post("/message", chatLimiter, chatMessage);

export default chatRouter;  