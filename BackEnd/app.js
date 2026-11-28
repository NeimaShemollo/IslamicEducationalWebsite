import express from "express"
import cookieParser from "cookie-parser"

export const app=express()
app.use(express.json())
app.use(cookieParser())
app.use("/api/v1/users",userRouter)
app.use("/api/v1/auth",authRouter)
app.use("/api/v1/post",postRouter)
app.use("/api/v1/attendance",attendanceRouter)
app.use("api/v1/group",groupRouter)
app.use("/api/v1/class",classRouter)
