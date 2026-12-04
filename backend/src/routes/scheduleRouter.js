import express from "express";

//middleware
import {adminAuth} from "../middleware/adminAuth.js"

//importing controllers
import { createSchedule ,
         getSchedules,
         updateSchedule , 
         deleteSchedule,
         bookingSchedule,
         cancelSchedule,
         getCustomer,
         deleteCustomer,
         editCustomer,
         getParcialCustomers,
         createCustomer
        }
         from "../controller/scheduleController.js";



//router
const router = express.Router()

router.post("/schedules" ,adminAuth, createSchedule);
router.post("/schedules/create-customer" , adminAuth , createCustomer)


router.get("/schedules" ,adminAuth,  getSchedules);
router.get("/schedules/customers", adminAuth , getCustomer);
router.get("/schedules/find-customer", adminAuth , getParcialCustomers)


router.delete("/schedules/:id",adminAuth,  deleteSchedule);
router.delete("/schedules/delete-customer/:id", adminAuth , deleteCustomer)

router.put("/schedules/:id" ,adminAuth,  updateSchedule);
router.put("/admin-booking-schedule/:id",adminAuth,  bookingSchedule);
router.put("/cancel-schedule-costumer/:id" ,adminAuth,  cancelSchedule);
router.put("/schedules/edit-customer/:id" , adminAuth , editCustomer);

export default router;