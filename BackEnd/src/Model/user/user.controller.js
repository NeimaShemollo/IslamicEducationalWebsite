import express from "express"
import argon2 from "argon2"
import { pool } from "../../Config/db.js"
import { asyncHandle } from "../../utils/errorAsync.js"

const findUserByEmailOrPhone = async (email,phone) =>{
     const findUserByEmailOrPhone = async (email,phone) => {
        const normalizedEmail =email.trim().toLowerCase();
        const user = await pool.query(
            `SELECT full_name,phone,email,password,role 
            FROM users
            WHERE email =$1 OR phone =$2`,
            [normalizedEmail,phone]
        );
        return user;
    } 
}
 export const createUser = asyncHandle(async(req,res,next)=>{
    const {full_name,phone,email,password,role='student'}=req.body;

    if (!gender || gender.toLowerCase() !== 'female'){
        res.status(403);
        throw new Error('Registration is exclusively for female students.')
    }
   if (await findUserByEmailOrPhone(email,phone)){
     res.status(400);
     throw new Error('A user with email or phone number already exists.')
   }

   const password_hash= await argon2.hash(password);

   const { rows } =await pool.query(
    `INSERT INTO users (full_name,phone,email,password_hash,gender,role)
     VALUES($1,$2,$3,$4,$5,$6)
     RETURNING id,full_name,phone,email,gender,role,created_at`,
     [full_name,phone,email,password_hash,gender,role]
   );
   const newUser = rows[0]

   const token = jwt.sign({id:newUser.id},)
 })