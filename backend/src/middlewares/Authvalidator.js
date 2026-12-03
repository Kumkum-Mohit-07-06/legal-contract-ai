import joi from 'joi'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
dotenv.config();

export const signupValidator = (req,res,next)=>{
    const schema = joi.object({
        email:joi.string().email().required(),
        fullName:joi.string().required(),
        password:joi.string().min(8).max(100).required()
    })
    const {error} = schema.validate(req.body)
    if(error){
        return res.status(400).json({message:error.details[0].message})
    }
    next()
}

export const loginValidator = (req,res,next)=>{
    const schema = joi.object({
        email:joi.string().email().required(),
        password:joi.string().min(8).max(100).required()
    })
    const {error} = schema.validate(req.body)
    if(error){
        return res.status(400).json({message:error.details[0].message})
    }
    next()
}

export const otpValidator1 = (req,res,next)=>{
    const schema = joi.object({
        email:joi.string().email().required()
    })
    const {error} = schema.validate(req.body)
    if(error){
        return res.status(400).json({message:error.details[0].message})
    }
    next()
}

export const otpValidator2 = (req,res,next)=>{
    const schema = joi.object({
        email:joi.string().email().required(),
        otp: joi.required()
    })
    const {error} = schema.validate(req.body)
    if(error){
        return res.status(400).json({message:error.details[0].message})
    }
    next()
}

export const userValidator = (req,res,next)=>{
    const token = req.cookies.token
    if(!token) return res.status(401).json({message:"No Token Found"})
    try{
    const decoded = jwt.verify(token, process.env.JWT_TOKEN);
    req.user_id = decoded.userId;
    next()
    }catch(e){
        return res.status(403).json({message:"Invalid Token"})
    }
}