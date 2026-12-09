const { z } = require("zod");

const registerSchema = z.object({
    name: z.string().trim().min(1),
    email: z.email().trim(),
    password : z.string().min(6).max(15)
});

const loginSchema = z.object({
    email : z.email().trim(),
    password: z.string().min(6).max(15)
})


module.exports = {registerSchema , loginSchema}