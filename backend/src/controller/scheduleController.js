//imports
import validator from "validator";


import Schedule from "../models/Schedule.js";
import Customer from "../models/Customer.js";
import { getNextDateByweekday } from "../utils/dateUtils.js";

//create Schedules

export const createSchedule = async (req,res) => {
    try{
        const {weekDay, bookings} = req.body;

        if(!weekDay){
            return res.status(400).json({
                msg : "weekDay is needed !"
            })
        }
        if( 
            !bookings || 
            !Array.isArray(bookings) || 
            bookings.length === 0
        ){
            return res.status(400).json({
                msg : "bookings must not be empty ! "
            })
        }

        const date = getNextDateByweekday(weekDay);

        //saving day , and times

        const existingSchedule = await Schedule.findOne({
             date
        });

        if(existingSchedule) {
            return res.status(401).json({
                msg : "schedule already created ! "
            })
        }


        const data = new Schedule({
            date,
            weekDay ,
            bookings 
        })

        const savedData = await data.save();

        if(!savedData){
            return res.status(500).json({
                msg : "could not save data !"
            })
        }

        res.status(200).json({
            msg : ` ${weekDay} Schedule saved suceffuly `,
            data
        })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "internal error"
        })
    
    }
}

//get schedules

export const getSchedules = async (req,res) => {
    try{

        const data = await Schedule.find();

        if(!data){
            return res.status(404).json({
                msg : " no schedules found ! "
            })
        }
        
        

        res.status(200).json({
            msg : `schedules`,
            data : data
        })


    }
    catch(error) {
        console.log(error);
        res.status(500).json({
            msg : "internal server error !"
        })
}

}

//update schedules

export const updateSchedule = async (req,res) => {
    try{
        const id = req.params.id;

        if(!id) {
            return res.status(404).json({
                msg : "ID is required"
            })
        }
        
        const {weekDay , bookings} = req.body;

        if(!weekDay){
            return res.status(400).json({
                msg : "weekDay and  bookings are needed ! "
            })
        }

        if( 
            !bookings || 
            !Array.isArray(bookings) || 
            bookings.length === 0
        ){
            return res.status(400).json({
                msg : "bookings must not be empty ! "
            })
        }
        
        

        const updatedSchedule = await Schedule.findByIdAndUpdate(id , {
            weekDay, bookings 

        });

        if(!updatedSchedule){
            return res.status(404).json({
                msg : "could not update schedules "
            })
        }



        res.status(200).json({
            msg : `${weekDay} schedule updated sucefully`
        })


    }
    catch(error) {
        console.log(error);
        res.status(500).json({
            msg : "internal erro"
        })
    
    }
}

//delete schedules

export const deleteSchedule = async (req,res) => {
    try{

        const id = req.params.id;

        if(!id) {
            return res.status(401).json({
                msg : "ID is required !"
            });
        }

        const deletedSchedule = await Schedule.findByIdAndDelete(id);

        if(!deletedSchedule){
            return res.status(500).json({
                msg : "could not delete schedule !"
            })
        }
        res.status(200).json({
            msg : " schedule deleted sucefully"
        })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "internal error"
        })
    }
}

//source for findind schedules


export const getParcialCustomers = async (req,res) => {
    try{

        const {search} = req.query;//name 

        
        const validatedName = validateName(search);
        
        
        if( 
            !search || 
            !validatedName || 
            search.length >= 15 || 
            typeof search !== "string"
        ) {
            return res.status(400).json({
                msg : "insert a valid costumer username"
            })

            
        }

        const customer = await Customer.find({
            name : {
                $regex : search, 
                $options : "i"
            }
            
        })
        .select("_id name phone")
        .limit(20);

        if(!customer){
            return res.status(404).json({
                msg : "could not find customer"
            })
        }

        res.status(200).json({
            customer
        })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "internal server error "
        })
    }
}

//book a schedule for a costumer


export const bookingSchedule = async (req,res) => {

    try{

        const id = req.params.id;
 
        const schedule = await Schedule.findOne({
            "bookings._id" : id
        });

        if(!schedule) {
            return res.status(404).json({
                msg : "invalid schedule !"
            })
        }

        


        const booking = schedule.bookings.id(id);

        if(!booking) {
            return res.status(404).json({
                msg : "booking not found  !"
            })
        }
        

        const data = {
            time : booking.time,
            customer : booking.customer
            
        }

        if(data.customer != null){
            return res.status(409).json({
                msg : "schedule is not avaliable"
            })
        }
        
        
        const {customer , service } = req.body;

        if(!customer){
            return res.status(404).json({
                msg : "insert a valid customer"
            })
        }

        const valitedCustomer = await Customer.findOne({
            "_id" : customer
        });

        if(!valitedCustomer){
            return res.status(400).json({
                msg : "costumer not found"
            });
        }

        if(!service){
            return res.status(400).json({
                msg : "select a service that you are looking for !"
            });
        }
        

        
        booking.customer = customer;
        booking.service = service;

        const savedSchedule = await schedule.save();

        if(!savedSchedule){
            return res.status(400).json({
                msg : "could not save booking !"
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

//cancel a costumer schedule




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

        booking.customer = null;
        booking.service = null;
        
        const savedSchedule = await schedule.save()

        if(!savedSchedule) {
            return res.status(400).json({
                msg : "could not update schedule!"
            })
        }
        res.status(200).json({
                msg : "schedule sucefully booked !",
                booking : booking
            })

        



    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not cancel schedule"
        })
    }
}

//create new customer 

export const createCustomer = async (req,res) => {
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
                return res.status(400).json({
                    msg : "user already exists"
                })
            }
            const customer = new Customer({
                name , 
                phone
                
            });
            const savedCustomer = await customer.save();

            if(!savedCustomer) {
                return res.status(400).json({
                    msg : "could not save cusyomer data"
                })
            }
            const customerId = customer._id;

            res.status(201).json({
                customerId
                
            });




    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not create customer"
        })

    }
}


//get costumers

export const getCustomer = async (req,res) => {
    try{

     const response = await Customer.find();

     const data = response.map(each => {

        const id = each.id;
        const name = each.name;
        const phone = each.phone;

        return {
            id,
            name, 
            phone
        }

           

     })

     res.status(200).json({
        data : data
     })

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not get customers"
        })
    }
}

//delete customer 

export  const deleteCustomer = async (req,res) => {
    try{

        const id = req.params.id;

        const deletedUser = await Customer.findByIdAndDelete(id);

        if(!deletedUser){
            return res.status(404).json({
                msg : "could not delete customer"
            })
        }
        



        res.status(200).json({
            msg : "user sucefully deleted"
        });

    }
    catch(error){
        console.log(error);
        res.status(500).json({
            msg : "could not delete customer"
        })
    }
}


//edit customer
export const editCustomer = async (req,res) => {
    try{


        const id = req.params.id;

        const currentData = await Customer.findOne({
            "_id" : id
        });

        if(!currentData){
            return res.status(404).json({
                msg : "could not find customer"
            })
        }

        const {name,phone} = req.body;
        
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
        
        const existingPhone = await Customer.findOne({
            phone: phone,
            _id: { $ne: id }
        });

        if(existingPhone){
            return res.status(401).json({
                msg : "could not register this number !!"
            });
        }

        const newData = await Customer.findByIdAndUpdate(
            id,
            {
                name,
                phone
            },
            {
                new: true,
                runValidators: true
            }
        );

        if(!newData) {
            return res.status(404).json({
                msg : "could not save data"
            })
        }

        const data = {
            name : name,
            phone : phone
        }

        res.status(200).json({data});


    }
    catch(error) {
        console.log(error);
        res.status(500).json({
            msg : "could not edit customer"
        })
    }
}
