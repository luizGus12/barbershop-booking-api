import mongoose from "mongoose";

const scheduleSchema = new mongoose.Schema(
    {
        date : {
            type : String,
            
        },
        weekDay : {
            type : String,
            
            
        },
        bookings : [
            {
                time : {
                    type : String,
                    required : true
                },
                customer: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Customer",
                default: null
                },

                service : {
                    type : String,
                    default : null
                }
                
                
                
            }
            
        ]
    },
)

const Schedule = mongoose.model("Schedule", scheduleSchema);

export default Schedule;