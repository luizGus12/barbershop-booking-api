import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js"


export const customerAuth = async (req , res , next) => {
    try{
        
        

        

        const token = req.cookies?.customerToken;

        
        if (!token) {
            return res.status(401).json({
                msg: "invalid token"
            });
        } 
        const payload = jwt.verify(
                    token , 
                    process.env.JWT_SECRET
        )
        const customer = await Customer.findById(payload.id);

        if (!customer) {
            return res.status(404).json({
                msg: "customer not found"
            });
        }

        

        
        req.customer = customer;
        


        next()

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "internal server error !"
        })
    }

}