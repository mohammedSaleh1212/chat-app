import Joi from 'joi'
import mongoose from "mongoose";
import jwt from 'jsonwebtoken'


const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true , minlength:6 },
  status: { type: String, enum: ['online', 'offline', 'away'], default: 'offline' },
  lastSeen: { type: Date, default: Date.now },
  profilePic: String
}, { timestamps: true });

userSchema.methods.generateAccessToken = function() { 
   const payload = { _id: this._id,};
 
return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' }); 
   

};

export const User =  mongoose.model('User', userSchema)

// utils/validation.js

function validateSignup (data){
  const schema = Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required(),

    email: Joi.string()
      .email()
      .required(),

    password: Joi.string()
      .min(6)
      .max(128)
      .required()
  });

  return schema.validate(data, { abortEarly: false });
};

// utils/validation.js
 function validateLogin (data){
  const schema = Joi.object({
    emailOrUsername: Joi.string().min(3).max(128).required(),
    password: Joi.string().min(6).max(128).required()
  });

  return schema.validate(data, { abortEarly: false });
};


export {
    validateSignup,
    validateLogin
} 
