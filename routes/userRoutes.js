import { Router } from "express";
import {
    registerUser,
    loginUser,
    getUserProfile,
    getAllUsersProfile,
    updateUserProfile
} from "../controllers/userController.js";

import { isAuthenticated, isAdmin } from "../middlewares/authMiddleware.js";

const userRouter = Router();

// ---------------- AUTH ROUTES ----------------
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

// ---------------- USER ROUTES ----------------
userRouter.get("/profile", isAuthenticated, getUserProfile);

userRouter.put("/profile", isAuthenticated, updateUserProfile);

// ---------------- ADMIN ROUTES ----------------
userRouter.get("/", isAuthenticated, isAdmin, getAllUsersProfile);

export default userRouter;