require("dotenv").config();
const app = require("./src/App");
const connectdb = require("./src/config/db");
const {connectRedis} = require("./src/config/redis");

const PORT = process.env.PORT || 5000 


 const connect = async()=>{
    await connectdb();
    await connectRedis();

        
app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});

 }

connect();