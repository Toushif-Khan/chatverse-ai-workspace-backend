const { createClient } = require('redis');
require('dotenv').config();


const client = createClient({
    ...(process.env.REDIS_PASSWORD && {
        username: process.env.REDIS_USERNAME,
        password: process.env.REDIS_PASSWORD
    }),
    socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT)
    }
});

client.on('error', (err) => {
    console.log('Redis Client Error:', err);
});

     const connectRedis  = async()=>{
        await client.connect();
        console.log("connected to redis")
     }

//        const testRedis = async () => {
//     await connectRedis();

//     await client.set('foo', 'bar');

//     const result = await client.get('foo');

//     console.log(result);
// };

// testRedis();

module.exports = { client , connectRedis };