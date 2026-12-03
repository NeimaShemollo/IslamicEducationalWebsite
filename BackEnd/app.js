import 'dotenv/config'
import express from "express"
import cookieParser from "cookie-parser"
import { router as userRouter } from "./src/Model/user/user.route.js"
import { router as authRouter } from "./src/Model/auth/auth.route.js"
import { router as postRouter } from "./src/Model/post/post.route.js"
import { router as attendanceRouter } from "./src/Model/attendance/attendance.route.js"
import { router as groupRouter } from "./src/Model/group/group.route.js"
import { router as classRouter } from "./src/Model/class/class.route.js"



export const app=express()
app.use(express.json())
app.use(cookieParser())
app.use("/api/v1/users",userRouter)
app.use("/api/v1/auth",authRouter)
app.use("/api/v1/post",postRouter)
app.use("/api/v1/attendance",attendanceRouter)
app.use("api/v1/group",groupRouter)
app.use("/api/v1/class",classRouter)
