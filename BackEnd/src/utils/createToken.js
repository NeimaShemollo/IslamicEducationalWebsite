import jwt from "jsonwebtoken"

export const generateToken =(user,secret_key,expiresIn,extraPayload={})=>{
     return jwt.sign(
        {id:user.id,role:user.role,...extraPayload},
        secret_key,
        {expiresIn}
     ) 
     return token
}