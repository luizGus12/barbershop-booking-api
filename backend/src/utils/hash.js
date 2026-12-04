import bcrypt from "bcrypt";

const password = await bcrypt.hash("oa7a45av" , 10);

console.log(password)