import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protectRoute = async (req, res, next) => {
  try {
    //1. get token from header
    const token  = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    //2.verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if(!decoded){
      return res.status(401).json({ message: "Unauthorized" });
    }

    //3.get user from db
    const user = await User.findById(decoded.id).select("-password");

    if(!user){
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;//add user to request object to see user in other routes
    next();

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Token is invalid" });
  }
}