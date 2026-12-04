import Admin from "../models/Admin.js";

//depedencies
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

//login

export const login = async (req,res) => {
    try{

        const{user , password} = req.body;

        if(!user.trim() || typeof user !== "string"){
            return res.status(401).json({
                msg : "insert valid data for user !"
            });
        }

        if(!password.trim() || typeof password !== "string"){
            return res.status(401).json({
                msg : "insert valid data for password !"
            });
        }

        const trueUser = await Admin.findOne({user});
        if(!trueUser){
            return res.status(401).json({
                msg : "incorrect user or password  !"
            });
        }


        const truePassword = await bcrypt.compare(password , trueUser.password);

        if(!truePassword){
            return res.status(401).json({
                msg : "incorrect user or password  !"
            });
        }

        //token
        const token = jwt.sign({
            id : trueUser._id
        },
        process.env.JWT_SECRET,
        {
            expiresIn : "1h"
        }
        );

        res.cookie("token" , token , {
            httpOnly : true,
            secure : false,
            sameSite : "lax",
            maxAge : 60 * 60 * 1000
        })

        res.status(200).json({
            msg : "sucesfull login !",
            token : token
        })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "internal server error "
        })
    }
}

export const logout = (req,res) => {
    res.clearCookie("token");
    res.json({
        msg : "admin logged out"
    })
}