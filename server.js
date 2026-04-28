


import express from "express";
import dotenv from "dotenv";
import prisma from "./config/db.js"; 
import authRouter from './routes/authRoutes.js'

dotenv.config();

const app = express();
const port = 5000;

// Middleware
app.use(express.json());

//Mounting Routes
app.use("/api/auth",authRouter)


app.get("/", (req, res) => {
  res.send("Server connected to the Url");
});



app.listen(port, () => {
  console.log(`Express server is listening on http://localhost:${port}`);
});