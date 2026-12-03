import 'dotenv/config'
import express from "express"
import argon2 from "argon2"
import { pool } from "../../Config/db.js"
import { asyncHandle } from "../../utils/errorAsync.js"
import { generateToken } from "../../utils/createToken.js"

const findUserByEmailOrPhone = async (email,phone) =>{
        const normalizedEmail =email.trim().toLowerCase();
        const user = await pool.query(
            `SELECT full_name,phone,email,password,role 
            FROM users
            WHERE email =$1 OR phone =$2`,
            [normalizedEmail,phone]
        );
        return user.rows[0];
    } 

 export const createUser = asyncHandle(async(req,res,next)=>{
    const {full_name,phone,email,password,gender,role='student'}=req.body;

    if (!gender || gender.toLowerCase() !== 'female'){
        res.status(403);
        throw new Error('Registration is exclusively for female students.')
    }
   if (await findUserByEmailOrPhone(email,phone)){
     res.status(400);
     throw new Error('A user with email or phone number already exists.')
   }

   const hashedPassword= await argon2.hash(password);

   const { rows }=await pool.query(
    `INSERT INTO users (full_name,phone,email,password,gender,role)
     VALUES($1,$2,$3,$4,$5,$6)
     RETURNING id,full_name,phone,email,gender,role,created_at`,
     [full_name,phone,email,hashedPassword,gender.toLowerCase(),role]
   );

        const newUser = rows[0];

    const accessToken = generateToken(
      newUser,
      process.env.ACCESS_TOKEN_SECRET_KEY,
      "15m"
    );
    const refreshToken = generateToken(
      newUser,
      process.env.REFRESH_TOKEN_SECRET_KEY,
      "30d"
    )
    res.cookie("refreshToken",refreshToken,{
      httpOnly:true,
      secure:process.env.NODE_ENV === "production",
      sameSite:"lax",
      maxAge:30 * 24 * 60 * 60 * 1000,
    })

   return res.status(201).json({
    message: "Assalamu Alaikum! User created successfully.",
    success:true,
    accessToken,
    user:newUser
   })
   
 })