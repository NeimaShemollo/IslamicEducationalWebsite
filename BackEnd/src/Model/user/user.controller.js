import 'dotenv/config'
import express from "express"
import argon2 from "argon2"
import { pool } from "../../Config/db.js"
import { asyncHandle } from "../../utils/errorAsync.js"
import { generateToken } from "../../utils/createToken.js"
import { success } from 'zod'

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

 export const getUsers=asyncHandle(async(req,res,next)=>{
  const page=parseInt(req.query.page,10) || 1 ;
  const limit=parseInt(req.query.limit,10) || 10 ;
  const offset=(page-1)*limit
  const { rows } =await pool.query(`SELECT id,
    full_name,phone,email,gender,role,telegram_id,created_at
    FROM users 
    ORDER BY created_at DESC LIMIT $1 OFFSET $2`,[limit,offset]
  )
    return res.status(200).json({success:true,users:rows})
 }) 
 export const getUser=asyncHandle(async(req,res,next)=>{
  const { id } =req.params
  if(!Number.isInteger(Number(id)) || Number(id)<=0){
    return res.status(400).json({success:false,message:"Invalid id"})
  }
  const { rows }=await pool.query(
    `SELECT id,full_name,phone,email,gender,role,telegram_id,created_at 
    FROM users 
    WHERE id=$1`,
    [Number(id)]
  )
  if(rows.length ===0){
    return res.status(404).json({
      success:false,
      message:"User not found"
    })
  }
   return res.status(200).json({
    success:true,
    user:rows[0]
   })
 })
 export const userUpdate=asyncHandle(async(req,res,next)=>{
  const { id }=req.params
  const {full_name,phone,email,role}=req.body
  if(!Number.isInteger(Number(id)) || Number(id)<=0){
    return res.status(400).json({success:false,message:"Invalid id"})
  }
  const query=`UPDATE users 
  SET
  full_name=COALESCE($1,full_name),
  phone=COALESCE($2,phone),
  email=COALESCE($3,email),
  role=COALESCE($4,role)
  WHERE id=$5
  RETURNING id,full_name,phone,email,role,created_at;`
  const values=[
    full_name ?? null,
    phone ?? null,
    email ?? null,
    role ?? null,
    Number(id),
  ]
  const { rows }=await pool.query(query,values);
  if(rows.length === 0){
    return res.status(404).json({
      success:false,
      message:"User not found",
      
    })
  }
  return res.status(200).json({
    success:true,
    message:"User updated successfully",
    data:rows[0],
  })
 })

 export const deleteUser=asyncHandle(async(req,res,next)=>{
  const { id }=req.params
  if(!Number.isInteger(Number(id)) || Number(id)<=0){
    return res.status(400).json({
      success:false,
      message:"Invalid id"
    })
  }
 const { rows }=await pool.query(`DELETE FROM users WHERE ID=$1
  RETURNING id,full_name,email`,[Number(id)])
  
  if(rows.length === 0){
    return res.status(404).json({
    success:false,
    message:"User not found"
    })
  }
  return res.status(200).json({
    success:true,
    message:"User deleted successfully",
    data:rows[0],
  })
 })