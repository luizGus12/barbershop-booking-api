import validator from "validator";
import crypto from "crypto";
import jwt from "jsonwebtoken";

import Schedule from "../models/Schedule.js";
import Customer from "../models/Customer.js";


//creating customer

//26/11/16
//continuar daq , ao cliente ser criado , precisamos de alguma forma criar um token que vai identfcar ele e os seus dados ,
//assim ao cliente marcar o horario , o req.customer irá preenchelo automaticamente **resolvido

//30/11/26
/*
precisamos criar um controller para numero novo , criar novo cliente
//se o numero ja estiver resgistrado , apenas fazer login 
//o numero de cada cliente servirá para se registrar e criar login , a api não usará um sistema forte de segurança 

**corrigido , agora o cliente marca o horário atraves do req.customer

--continuar validação de dados de login
*/

//controller para registro/login de cliente

export const customerRegister = async (req,res) => {
    try{
        const {name , phone} = req.body;

        
    
            if(typeof name !== "string" || 
                !name?.trim() ||
                name.length > 20
            ) {
                return res.status(400).json({
                    msg : "insert a valid name !"
                });
            }

            if(
                typeof phone !== "string" || 
                !phone?.trim() ||
                !validator.isMobilePhone(phone , "pt-BR") ) {
                return res.status(400).json({
                    msg : "insert a valid number !"
                });
            }



            const existingCustomer = await Customer.findOne({phone});

            
            if(existingCustomer) {

                const token = jwt.sign(
                    {
                        id: existingCustomer._id,
                        name: existingCustomer.name
                    },
                    process.env.JWT_SECRET,
            
                );

                res.cookie("customerToken" , token, {
                    httpOnly : true,
                    secure : false,
                    sameSite : "lax"
                

                });
                
                res.status(201).json({
                    msg : "user sucefully logged in !"
                })
                
            }

            else if (!existingCustomer) {

                const customer = new Customer({
                    name , 
                    phone , 
                    
                });

                
                const savedCustomer = await customer.save();

                if(!savedCustomer) {
                    return res.status(400).json({
                        msg : "could not create customer "
                    })
                }

                    const token = jwt.sign({
                        id : savedCustomer._id
                    },
                    process.env.JWT_SECRET,
                    
                    );

        
                    res.cookie("customerToken" , token, {
                        httpOnly : true,
                        secure : false,
                        sameSite : "lax"
                    })

                    res.status(201).json({
                        msg : "customer sucefully registered !",
                        
                        
                    });

            }else {
                return res.status(400).json({
                    msg : "erro while processing customer !"
                })
            }







    }

    catch (error) {

        console.log(error)

        res.status(500).json({
            msg : "internal server error !"
        })

    }
}



//controller getMe

export const getMe = async (req,res) => {
    try{

        const customer = req.customer;

        console.log(customer)

        res.status(200).json({
            name : customer.name,
            phone : customer.phone
        });

    }
    catch(error) {
        console.log(error);
        res.status(500).json({
            msg : "internal server error!"
        })
    }
}



//avaliable bookings
export const avaliableBookings = async(req,res) => {
    try{

        const data = await Schedule.find();

        if(!data) {
            return res.status(400).json({
                msg : "could not find schedules"
            })
        }


        

        const avaliableBookings = data.map(el => {
             const weekday = el.weekDay
             const avaliable = el.bookings.filter(item => item.customer === null && item.service === null)

             return{
                weekDay : weekday,
                bookings : avaliable
             }

             
    })
        


        

        
        res.status(200).json({
            data : avaliableBookings
        })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not get avaliable schedules"
        })
    }
}

//booking a schedule

export const bookingSchedule = async (req,res) => {

    try{
        const id = req.params.id;


        const{service} = req.body;
        
        if(!service) {

            return res.status(400).json({
                msg : "select a service for your booking !"
            })

        }
        const customer  = req.customer;

        if(!customer) {

            return res.status(400).json({
                msg : "could not find customer!"
            })

        }
        const schedule = await Schedule.findOne({
            "bookings._id" : id
        });

        if(!schedule) {
            return res.status(400).json({
                msg : "provided id was not found at database !"
            })
        }

        if(!customer){
            return res.status(400).json({
                msg : "customer not found!"
            });
        }


        const booking = schedule.bookings.id(id);

        if (booking.customer) {
           return res.status(400).json({
             msg: "schedule is not avaliable"
        });
}

        booking.customer = customer;
        booking.service = service;

        const savedSchedule = await schedule.save();

        if(!savedSchedule) {
            return res.status(409).json({
                msg : "could not save data"
            })
        }

        res.status(200).json({
                msg : "schedule sucefully booked !"
            })
    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not book a schedule"
        })
    }


}

//cancel a schedule

export const cancelSchedule = async (req,res) => {
    try{

        const id = req.params.id;

        const schedule = await Schedule.findOne({
            "bookings._id" : id
        });

        if(!schedule){
            return res.status(400).json({
                msg : "schedule not found"
            });
        }

        const booking = schedule.bookings.id(id);

        if (!booking) {
            return res.status(404).json({
                msg: "booking not found"
            });
        }

        const validUserToken = req.customer._id;
        

        if (
                !booking.customer ||
                booking.customer.toString() !== validUserToken.toString()
            ) {
                return res.status(401).json({
                    msg: "could not cancel schedule"
                });
            }

        

        
        booking.customer = null;
        booking.service = null;

        const savedSchedule = await schedule.save()
        
        if(!savedSchedule) {
            return res.status(409).json({
                msg : "could not save data"
            })
        }

        res.status(200).json({
                msg : "schedule sucefully canceled !"
                
            })



    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not cancel schedule"
        })
    }
}

//my schedules

export const mySchedules = async (req,res) => {
    try {

        const customer = req.customer;

        if(!customer) {
            return res.status(404).json({
                msg : "could not find customer !"
            })
        }
        const id = customer._id;

        
        const schedules = await Schedule.find({
            "bookings.customer" : id
        });

        if(schedules.length === 0 ||
            !schedules
        ){
            return res.status(404).json({
                msg : "bookings not found"
            })
        }

        const bookings = 
        schedules.map(el => {
            const weekday = el.weekDay;
            const booking = el.bookings
            
            .filter(item => 
                item.customer?.toString() === id.toString()
            )

            const myBookings = booking.map(book => {
                const time = book.time;
                const service = book.service;

                return {
                    time : time , 
                    service : service
                }
            })
            

            return {
                weekDay : weekday , 
                bookings : myBookings
            }
        });

        

        res.status(200).json({
            data : bookings
        })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not get schedules"
        })
    }
}

export const logout = (req,res) => {

    res.clearCookie("customerToken");

    res.json({
        msg : "customer logged out"
    })
}
