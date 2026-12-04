export const getNextDateByweekday = (weekDay) => {

    const today = new Date();


    const currentDay = today.getDay();
    //tranforma o dia que queremos em uma posição


    const weekDays = {
        sunday: 0,
        monday: 1,
        tuesday: 2,
        wednesday: 3,
        thursday: 4,
        friday: 5,
        saturday: 6
    };

    //dia que queremos 
    const targetDay = weekDays[weekDay];
    
    // dia que queremos chegar
    const daysUntil = (targetDay - currentDay + 7) % 7;

    //alterar a data 
    today.setDate(today.getDate() + daysUntil);

    return today.toISOString().split("T")[0];
}

