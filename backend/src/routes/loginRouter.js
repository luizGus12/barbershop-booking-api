
//depedencies

import express from "express";

//config

//middleware
import {rateLogin} from "../middleware/rateLimit.js";
const router = express.Router();

//exporting functions
import {login,
        logout
} 
   
   from "../controller/loginController.js";



router.post("/login" ,rateLogin, login);
router.post("/logout", logout)

export default router;