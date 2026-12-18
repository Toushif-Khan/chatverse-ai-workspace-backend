const {client} = require("../config/redis");


const authLimit = async(req,res,next)=>{

    const ip = req.ip;
    const key = `rate-limit:auth:${ip}`;

        const count = await client.incr(key);

        if(count === 1){
           await client.expire(key,60);
        }

        if(count > 3){
            return res.status(429).json({
                message: "too many request"
            })
        }

    next();
}

module.exports = authLimit;