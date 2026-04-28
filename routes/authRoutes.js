
import { Router } from "express"
import {register,
    login,
    googleLogin,
    verifyEmail,
    getMe,
    logout,
    forgetPassword,
    resetPassword,
    refreshToken }from "../controllers/authController.js"
// import { verifyToken } from "../middlewares/authMiddleware.js"
const authRouter = Router()

authRouter.post("/register",register)
authRouter.post("/login",login)
authRouter.post("/google-login",googleLogin)
authRouter.post("/verify-email",verifyEmail)
authRouter.get("/me",getMe)
authRouter.post("/logout",logout)
authRouter.post("/forget-password",forgetPassword)
authRouter.post("/reset-password",resetPassword)
authRouter.post("/refresh-token",refreshToken)


export default authRouter