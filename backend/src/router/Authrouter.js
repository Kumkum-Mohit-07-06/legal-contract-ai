import express from "express"
import multer from 'multer'
import path from 'path'
import fs from 'fs'

const routes = express.Router()

import {signupValidator, loginValidator, otpValidator1, otpValidator2, userValidator} from '../middlewares/Authvalidator.js'
import {sendotp,verifyotp,signup,login,fileToAnalyze, getContractResult, getAllContracts, deleteContract, runChat} from '../../Authcontroller.js'

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

routes.post('/sentotp',otpValidator1,sendotp);
routes.post('/verifyotp',otpValidator2,verifyotp);
routes.post('/signup',signupValidator,signup);
routes.post('/login',loginValidator,login);
routes.post('/savingfiletoanalyze',userValidator,upload.single('contract'),fileToAnalyze);
routes.get('/contract-result/:contractId', userValidator, getContractResult);
routes.get('/getallcontracts', userValidator, getAllContracts);
routes.post('/deletecontract', userValidator, deleteContract);
routes.post('/runchat', userValidator, runChat);


export default routes;