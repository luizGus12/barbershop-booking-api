//dependencies
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";


//import routes functions and const
import {connectDB} from "./config/db.js";
import { refreshSchedules } from "./utils/refreshSchedules.js";

//importing routes
import ScheduleRouter from "./routes/scheduleRouter.js";
import customerRouter from "./routes/customerRouter.js";
import loginRouter from "./routes/loginRouter.js"

//configurations
const app = express();
app.use(express.json());
dotenv.config();
app.use(cookieParser());

    
connectDB(); //database
refreshSchedules();



//routes
app.get("/", (req,res)=> {

    res.json({
        msg :"hello world"
    })

})

app.use(ScheduleRouter);
app.use(customerRouter);
app.use(loginRouter);



//server
app.listen(4000, ()=> {
    console.log("server is running")
})