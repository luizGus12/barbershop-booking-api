import jwt from "jsonwebtoken";

export const adminAuth = (req,res , next) => {
    try{
        const token = req.cookies.token;
        if(!token){
            return res.status(401).json({
                msg : "invalid token"
            });
        }
        const payload = jwt.verify(
            token , 
            process.env.JWT_SECRET
        )
        req.user = payload;

        next();

        
            
        
    }
    catch(error) {
        console.log(error);
        res.stattus(500).json({
            msg : "internal server error"
        })
    }
}