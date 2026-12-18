const {client} = require("../config/redis");


const rateLimit = async(req,res,next)=>{

    const ip = req.ip;
    const key = `rate-limit:api:${ip}`;

        const count = await client.incr(key);

        if(count === 1){
           await client.expire(key,60);
        }

        if(count > 50){
            return res.status(429).json({
                message: "too many request"
            })
        }

    next();
}

module.exports = rateLimit;