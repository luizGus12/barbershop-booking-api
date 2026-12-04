import express from "express";
import {
        avaliableBookings,
        bookingSchedule,
        cancelSchedule,
        getMe,
        mySchedules,
        logout,
        customerRegister

} from "../controller/customerController.js";

import { customerAuth } from "../middleware/customerAuth.js";

const router = express.Router();

router.get("/customer" , avaliableBookings);
router.get("/customer-cookie" ,customerAuth , (req,res) => {
        res.json({
                customer : req.customer
        })
});
router.get("/customer/me",customerAuth, getMe);
router.get("/customer/schedules" , customerAuth , mySchedules );


router.put("/customer/:id" ,customerAuth, bookingSchedule);
router.put("/customer/cancel/:id",customerAuth, cancelSchedule);


router.post("/customer/register", customerRegister);
router.post("/customer/logout" , logout);





export default router;