import { app } from "./app.js"
import crypto from "crypto"


const port=process.env.PORT
app.listen(port,()=>{
    console.log("App is running")
})