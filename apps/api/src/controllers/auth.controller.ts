import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/user.model";
import { OAuth2Client } from "google-auth-library";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key_healthychef";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "1234567890-mockclientid.apps.googleusercontent.com";
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

export const authController = {
 
  mockGoogleLogin: async (req: Request, res: Response) => {
    try {
      const { credential, email: bodyEmail, name: bodyName, avatarUrl: bodyAvatar } = req.body;
      
      let email, name, avatarUrl;

      if (credential) {
        try {
          // If using a valid Client ID, we should verify the ticket securely via Google Servers
          if (!GOOGLE_CLIENT_ID.includes("mockclientid")) {
             const ticket = await client.verifyIdToken({
               idToken: credential,
               audience: GOOGLE_CLIENT_ID,
             });
             const payload = ticket.getPayload();
             if (!payload) throw new Error("Invalid payload");
             
             email = payload.email;
             name = payload.name;
             avatarUrl = payload.picture;
          } else {
             // Fallback bypass logic so the app won't crash if a user clicks the real button without providing an env Client ID
             const decoded = jwt.decode(credential) as any;
             email = decoded?.email || "mockuser@google.com";
             name = decoded?.name || "Mock User";
             avatarUrl = decoded?.picture || `https://ui-avatars.com/api/?name=Mock+User`;
          }
        } catch (e) {
          console.error("Token verification failed", e);
          return res.status(401).json({ success: false, error: "Invalid Google Token" });
        }
      } else {
         // Direct field fallback for API testing (Postman)
         email = bodyEmail;
         name = bodyName;
         avatarUrl = bodyAvatar;
      }
      
      if (!email || !name) {
        return res.status(400).json({ success: false, error: "Email and name are required." });
      }

      // Find user
      let user = await UserModel.findOne({ email });

      if (!user) {
        // Create new user and a dedicated Tenant ID for data isolation
        const newTenantId = new mongoose.Types.ObjectId();
        user = await UserModel.create({
          email,
          name,
          avatarUrl,
          tenantId: newTenantId
        });
      }

      // Generate JWT session token
      const token = jwt.sign(
        { userId: user._id, tenantId: user.tenantId, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl
          },
          token
        }
      });
    } catch (error: any) {
      console.error("Auth Error:", error);
      res.status(500).json({ success: false, error: "Internal server error during authentication." });
    }
  },

  register: async (req: Request, res: Response) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ success: false, error: "All fields are required" });
      }

      const existingUser = await UserModel.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, error: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newTenantId = new mongoose.Types.ObjectId();
      
      const user = await UserModel.create({
        name,
        email,
        password: hashedPassword,
        tenantId: newTenantId,
        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`
      });

      const token = jwt.sign(
        { userId: user._id, tenantId: user.tenantId, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.status(201).json({
        success: true,
        data: {
          user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
          token
        }
      });
    } catch (error: any) {
      console.error("Register error:", error);
      res.status(500).json({ success: false, error: "Server error during registration" });
    }
  },

  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Email and password are required" });
      }

      const user = await UserModel.findOne({ email });
      if (!user || !user.password) {
        return res.status(401).json({ success: false, error: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, error: "Invalid email or password" });
      }

      const token = jwt.sign(
        { userId: user._id, tenantId: user.tenantId, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.status(200).json({
        success: true,
        data: {
          user: { id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
          token
        }
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ success: false, error: "Server error during login" });
    }
  }
};
