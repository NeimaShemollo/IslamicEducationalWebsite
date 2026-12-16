import { z } from 'zod'


export const userSchema = z.object({
    full_name: z
       .string({required_error:'Full name is required'})
       .trim()
       .min(3, 'Full name must be at least 3 characters')
       .max(100, 'Full name cannot exceed 100 characters'),

    phone: z
      .string({required_error: 'Phone number is required'})
      .trim()
      .regex(
        /^(\+251|0)[79][0-9]{8}$|^\+[1-9][0-9]{7,14}$/,
        'Enter a valid phone number (e.g., 0911223344 or +251911223344 )'
      ) ,
    email : z
       .string({ required_error: 'Email is required'})
       .trim()
       .email('Please enter a valid email address')
       .max(100,'Email cannot exceed 100 characters')
       .toLowerCase(),  
       
    password: z
       .string({ required_error: 'Password is required'})
       .min(6, 'Password must be at least 6 characters')
       .max(100, 'Password is too long'),
       
    gender: z 
       .string({ required_error:'Gender is required'})
       .trim()
       .toLowerCase()
       .refine((val) =>val === 'female',{
        message: 'Registration is exclusively for female students and teachers.',
       }),  
    role: z
       .enum(['student','teacher'],{
        errorMap:() => ({ message:"Role must be either 'teacher','student' or 'admin'"})
       })
        .optional()
        .default('student')   
   }) 

   export const userUpdateSchema=userSchema
      .omit({ password:true,gender:true})
      .extend({
         role:z
         .enum(['student','teacher','admin'],{
            errorMap:() =>({message:"Role must be 'student','teacher','admin'"}),
         })
         .optional(),
      })
      .partial()
      .refine((data)=>Object.keys(data).length > 0,{
         message:'Please provide at least one field to update',
      })

