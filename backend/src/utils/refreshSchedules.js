
import Schedule from "../models/Schedule.js";

export const refreshSchedules = async () => {
    try {
        const schedules = await Schedule.find();

        const today = new Date().toISOString().split("T")[0];

        for (const schedule of schedules) {

            if (schedule.date < today) {

                const nextDate = new Date(
                    `${schedule.date}T00:00:00.000Z`
                );

                nextDate.setUTCDate(nextDate.getUTCDate() + 7);

                schedule.date = nextDate.toISOString().split("T")[0];

                schedule.bookings.forEach((booking) => {
                    booking.customer = null;
                    booking.service = null;
                });

                await schedule.save();

                console.log(
                    `Agenda ${schedule.weekDay} renovada para ${schedule.date}`
                );
            }
        }

    } catch (error) {
        console.error("Error refreshing schedules:", error);
    }
};