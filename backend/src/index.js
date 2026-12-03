import express from 'express'
import cors from 'cors'
import dotenv from "dotenv";
dotenv.config();

import cookieParser from 'cookie-parser'
import Authrouter from "./router/Authrouter.js"

// webpush.setVapidDetails(
//     "mailto:test@test.com",
//     process.env.VAPID_PUBLIC_KEY,
//     process.env.VAPID_PRIVATE_KEY
// );

const app = express();

app.use(cors({origin:"http://localhost:5173",credentials:true}));
app.use(express.json());
app.use(cookieParser());
app.use("/auth",Authrouter)

console.log('PORT environment variable:', process.env.PORT);

app.listen(process.env.PORT,(req,res)=>{
    console.log(`server listening on http://localhost:${process.env.PORT}`);
})
