import mongoose from "mongoose";

export async function connectDB() {
    try{
        await mongoose.connect(process.env.MONGO_URI);
            console.log("conectado ao banco de dados");
        
    }
    catch(erro){
        console.log("não pode conectar ao mongoDb"+erro);
    }
}
