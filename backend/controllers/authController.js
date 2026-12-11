import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { username, email, password, phone } = req.body;
    //1. check if user exists
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    //2.hash password
    const hashPassword = await bcrypt.hash(password, 10);
    //3.create user
    const newUser = await User.create({
      username,
      email,
      password: hashPassword,
      phone,
    });
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    //1.check if user exist
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    //2.check if password is correct
    const isMatch = await bcrypt.compare(password, user.password)
    if(!isMatch){
      return res.status(400).json({ message: "Invalid password" });
    }
    //3.generate token
    const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, { expiresIn: "7d" })

    //4.remove password from user object to not send it to client
    const userObject = user.toObject();
    delete userObject.password;
    res.status(200).json({ message: "Login successful", user: userObject, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { username: name, email, phone }, 
      { new: true }
    ).select("-password");
    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {

    const user = await User.findById(req.user._id).select("-password").lean();
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json( user );
  } catch (error) {
    console.log("Error in getMe controller:", error.message);
    res.status(500).json({ message: error.message });
  }
};