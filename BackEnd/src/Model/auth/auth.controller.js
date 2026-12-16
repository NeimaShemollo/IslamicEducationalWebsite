import express from "express"
import { asyncHandle } from "../../utils/errorAsync"
import { pool } from "../../Config/db"
import argon2  from "argon2"
import jwt from "jsonwebtoken"
import { generateToken } from "../../utils/createToken"

export const login=asyncHandle(async(req,res,next)=>{
    const { email,password} =req.body
    const normalizedEmail = email.trim().toLowerCase();

    const userResult = await pool.query(
        `SELECT id,email,password,role FROM users WHERE email=$1`,
        [normalizedEmail]
    );
    const user = userResult.rows[0] ?? null
})