

import prisma from "../config/db.js";

//Register a New User
export const register = async (req,res) => {
    try {
        const {firstName,lastName,email,password} = req.body;
        const newUser = await prisma.user.create({
            data:{
                firstName,
                lastName,
                email,
                password
            }
        })
        res.status(201).json({ message: "User registered successfully", user: newUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}


//Login User
export const login = async (req,res) =>{
    try{
        const {email,password} =  req.body;
        const user = await prisma.user.findUnique({
            where:{email}
        })
        res.status(200).json({message:"Login successful",user})
    } catch(error) {
        res.status(500).json({error:error.message})
    } 
}

//Google Login
export const googleLogin = async (req,res) =>{
    try{
        const {email,firstName,lastName} = req.body;
        let user = await prisma.user.findUnique({
            where:{email}
        })
        if(!user){
            user = await prisma.user.create({
                data:{
                    email,
                    firstName,
                    lastName,
                    googleId,emailVerified:true
                }
            })
        }
        res.status(200).json({message:"Google login successful",user})
    } catch(error) {
        res.status(500).json({error:error.message})
    }
}

//Email Verification
export const verifyEmail = async (req,res) => {
    try{
        const {email} = req.body;
        const user = await prisma.user.findUnique({
            where:{email}
        })
        res.status(200).json({message:"Email verified successfully",user})
    } catch(error) {
        res.status(500).json({error:error.message})
    }
}

//Get Current User
export const getMe = async (req,res) => {
    try{
        const userId = req.user.id;
        const user = await prisma.user.findUnique({
            where:{id:userId}
        })
        res.status(200).json({message:"User found",user})
    } catch(error) {
        res.status(500).json({error:error.message})
    }
}

//Logout User
export const logout = async (req,res) => {
    try{
        res.status(200).json({message:"Logout successful"})
    } catch(error) {
        res.status(500).json({error:error.message})
    }
}

//Forget Password
export const forgetPassword = async (req,res) => {
    try{
        const {email} = req.body;
        const user = await prisma.user.findUnique({
            where: {email}
        })
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        res.status(200).json({message: "Password reset link sent to email",user})
        } catch(error){
        res.status(500).json({error:error.message})
    }
}


//Reset Password
export const resetPassword = async (req,res) =>{
    try{
        const {email,Password} = req.body;
        const user = await prisma .user.findUnique({
            where: {email}
        })
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        await prisma.user.update({
            where: {email},
            data: {password:Password}
        })
        res.status(200).json({message:"Password reset successfully"})
    } catch(error){
        res.status(500).json({error:error.message})
    }
}

//Refresh Token
export const refreshToken = async (req,res) => {
    try{
        res.status(200).json({message: "Token refreshed successfully"})
    } catch(error){
        res.status(500).json({error:error.message})
    }
}