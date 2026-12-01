import "dotenv/config";
import express from "express"; import cors from "cors"; import helmet from "helmet"; import morgan from "morgan"; import rateLimit from "express-rate-limit"; import mongoose from "mongoose";
import auth from "./routes/auth.js"; import profile from "./routes/profile.js"; import jobs from "./routes/jobs.js"; import apps from "./routes/applications.js"; import ai from "./routes/ai.js";
const app=express(); app.disable("x-powered-by"); app.use(helmet()); app.use(cors({origin:process.env.CLIENT_URL||"http://localhost:5173"})); app.use(express.json({limit:"1mb"})); app.use(morgan("tiny")); app.use("/api",rateLimit({windowMs:900000,limit:300}));
app.get("/api/health",(req,res)=>res.json({status:"ok"})); app.use("/api/auth",auth); app.use("/api/profile",profile); app.use("/api/jobs",jobs); app.use("/api/applications",apps); app.use("/api/ai",ai);
app.use((req,res)=>res.status(404).json({message:"Route not found"})); app.use((err,req,res,next)=>{if(process.env.NODE_ENV!=="test")console.error(err.message);res.status(err.status||500).json({message:err.status?err.message:"Something went wrong"});});
if(process.env.NODE_ENV!=="test") mongoose.connect(process.env.MONGODB_URI).then(()=>app.listen(process.env.PORT||5000,()=>console.log("Job Hunter API ready"))).catch(e=>{console.error("MongoDB connection failed:",e.message);process.exit(1)});
export default app;
