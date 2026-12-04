import axios from "axios";
import "dotenv/config";

export const sendWhatsappMessage = async (phone, message) => {
    try{

        const response = await axios.post(
            `https://graph.facebook.com/vXX.X/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
            {
                messaging_product : "whatsapp",
                recipient_type : "individual",
                to : phone,
                type : "text",
                text: {
                    body : message
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
                    "Content-Type": "application/json"
                }
            }

        );

        return response.data;

    }
    catch(error) {
        console.error(
            "whatsApp API error : ",
            error.response?.data || error.message
        );

        throw error;
    }
}


export const sendWhatsAppTestTemplate = async (phone) => {
    try {
        const response = await axios.post(
            `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
            {
                messaging_product: "whatsapp",
                to: phone,
                type: "template",
                template: {
                    name: "hello_world",
                    language: {
                        code: "en_US"
                    }
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
                    "Content-Type": "application/json"
                }
            }
        );

        console.log("Mensagem aceita pela API:", response.data);
        return response.data;

    } catch (error) {
        console.error(
            "Erro ao enviar mensagem:",
            error.response?.data || error.message
        );

        throw error;
    }
};
