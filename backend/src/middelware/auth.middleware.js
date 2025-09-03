import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import { CustomError } from "../utils/customError.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      const err = new CustomError("Unauthorized - No token provided.", 401, {
        info: "Unauthorized - No token provided.",
      });
      throw err;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded) {
      const err = new CustomError("Unauthorized - Invalid token.", 401, {
        info: "Unauthorized - Invalid token.",
      });
      throw err;
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      const err = new CustomError("User not found.", 404, {
        info: "User not found.",
      });
      throw err;
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

