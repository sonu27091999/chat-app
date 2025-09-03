import bcrypt from "bcryptjs";

import { CustomError } from "../utils/customError.js";
import User from "../models/user.model.js";
import { generateToken } from "../lib/jwt.js";
import cloudinary from "../lib/cloudinary.js";

export const signup = async (req, res, next) => {
  const { fullName, email, password } = req.body;
  try {
    if (!fullName || !email || !password) {
      const err = new CustomError("All fields are required.", 422, {
        info: "All fields are required.",
      });
      throw err;
    }
    if (password.length < 6) {
      const err = new CustomError(
        "Password must be at least 6 characters.",
        422,
        { info: "Password must be at least 6 characters." }
      );
      throw err;
    }

    const user = await User.findOne({ email });

    if (user) {
      const err = new CustomError("Email already exists.", 422, {
        info: "Email already exists.",
      });
      throw err;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
    });

    if (newUser) {
      // generating jwt token here
      generateToken(newUser._id, res);
      await newUser.save();

      res.status(201).json({
        _id: newUser._id,
        fullName,
        email,
        profilePic: newUser.profilePic,
      });
    } else {
      const err = new CustomError("Invalid user data.", 422, {
        info: "Invalid user data.",
      });
      throw err;
    }
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      const err = new CustomError("Invalid credentials.", 401, {
        info: "Invalid credentials.",
      });
      throw err;
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      const err = new CustomError("Invalid credentials.", 401, {
        info: "Invalid credentials.",
      });
      throw err;
    }
    generateToken(user._id, res);
    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      profilePic: user.profilePic,
    });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res, next) => {
  try {
    res.cookie("jwt", "", {
      maxAge: 0,
    });
    res.status(200).json({ message: "Logged out successfully." });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { profilePic } = req.body;
    const userId = req.user._id;

    if (!profilePic) {
      const err = new CustomError("Profile pic is required.", 400, {
        info: "Profile pic is required.",
      });
      throw err;
    }

    const uploadResponse = await cloudinary.uploader.upload(profilePic);
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        profilePic: uploadResponse.secure_url,
      },
      { new: true }
    );

    res.status(200).json(updatedUser);
  } catch (err) {
    next(err);
  }
};

export const checkAuth = (req, res, next) => {
  try {
    res.status(200).json(req.user);
  } catch (err) {
    next(err);
  }
};

