import express from "express"
import { userSchema } from "./user.schema.js"
import { createUser } from "./user.controller.js"
import { validator } from "../../Middleware/validator.js"

export const router = express.Router()
router.post("/",validator(userSchema),createUser)