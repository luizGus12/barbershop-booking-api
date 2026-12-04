import rateLimit from "express-rate-limit";

export const rateLogin = rateLimit({
    windowMs : 15 * 60 * 100,
    max : 2,
    message : {
        msg : "many atemps , try again later !"
        
    }
})