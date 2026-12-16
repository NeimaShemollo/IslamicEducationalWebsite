import express from "express"
import { userSchema,userUpdateSchema } from "./user.schema.js"
import { createUser, deleteUser, getUser, getUsers, userUpdate } from "./user.controller.js"
import { validator } from "../../Middleware/validator.js"
import { authorizeRoles, verifyAccessToken } from "../../Middleware/authMiddleware.js"


export const router = express.Router()
router.post("/",validator(userSchema),createUser)
router.get("/",verifyAccessToken,authorizeRoles("admin","teacher"),getUsers)
router.get("/:id",verifyAccessToken,authorizeRoles("admin","teacher"),getUser)
router.patch("/:id",verifyAccessToken,authorizeRoles("admin"),validator(userUpdateSchema),userUpdate)
router.delete("/:id",verifyAccessToken,authorizeRoles("admin"),deleteUser)