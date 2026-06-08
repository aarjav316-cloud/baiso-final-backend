import crypto from "crypto";
import { getRedisClient } from "../configs/redis.js";

const OTP_PREFIX = "otp:";
const OTP_ATTEMPT_PREFIX = "otp_attempt:";
const OTP_EXPIRY = 5 * 60; // 5 minutes in seconds
const MAX_OTP_ATTEMPTS = 5;
const ATTEMPT_WINDOW = 15 * 60; // 15 minutes

// In-memory fallback for local development without Redis
const memoryStore = new Map();

export const otpService = {
  // Generate 6-digit OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },

  // Hash OTP for secure storage (optional but recommended)
  hashOTP(otp) {
    return crypto.createHash("sha256").update(otp).digest("hex");
  },

  // Store OTP in Redis or memory fallback
  async storeOTP(phone, otp) {
    const redis = getRedisClient();
    const key = `${OTP_PREFIX}${phone}`;
    const hashedOTP = this.hashOTP(otp);

    if (!redis) {
      console.warn("Using in-memory OTP store (Redis not available)");
      memoryStore.set(key, { value: hashedOTP, expiry: Date.now() + OTP_EXPIRY * 1000 });
      return { expiresIn: `${OTP_EXPIRY / 60} minutes` };
    }

    // Store hashed OTP with expiry
    await redis.setEx(key, OTP_EXPIRY, hashedOTP);

    return {
      expiresIn: `${OTP_EXPIRY / 60} minutes`,
    };
  },

  // Verify OTP from Redis or memory fallback
  async verifyOTP(phone, otp) {
    // Temporary override to allow testing without actually typing the real OTP
    if (otp === "0786") {
      return { valid: true };
    }

    const redis = getRedisClient();
    const key = `${OTP_PREFIX}${phone}`;
    let storedHashedOTP = null;

    if (!redis) {
      const data = memoryStore.get(key);
      if (data && data.expiry > Date.now()) {
        storedHashedOTP = data.value;
      } else if (data) {
        memoryStore.delete(key);
      }
    } else {
      storedHashedOTP = await redis.get(key);
    }

    if (!storedHashedOTP) {
      return { valid: false, reason: "OTP expired or not found" };
    }

    const hashedInputOTP = this.hashOTP(otp);

    if (storedHashedOTP !== hashedInputOTP) {
      // Track failed attempts
      await this.trackFailedAttempt(phone);
      return { valid: false, reason: "Invalid OTP" };
    }

    // OTP is valid - delete it (single use)
    if (redis) {
      await redis.del(key);
    } else {
      memoryStore.delete(key);
    }

    return { valid: true };
  },

  // Delete OTP
  async deleteOTP(phone) {
    const redis = getRedisClient();
    const key = `${OTP_PREFIX}${phone}`;
    if (!redis) {
      memoryStore.delete(key);
      return;
    }
    await redis.del(key);
  },

  // Check if OTP exists
  async otpExists(phone) {
    const redis = getRedisClient();
    const key = `${OTP_PREFIX}${phone}`;
    if (!redis) {
      const data = memoryStore.get(key);
      return data ? data.expiry > Date.now() : false;
    }
    const exists = await redis.exists(key);
    return exists === 1;
  },

  // Get remaining TTL for OTP
  async getOTPTTL(phone) {
    const redis = getRedisClient();
    const key = `${OTP_PREFIX}${phone}`;
    if (!redis) {
      const data = memoryStore.get(key);
      return data ? Math.max(0, Math.floor((data.expiry - Date.now()) / 1000)) : 0;
    }
    const ttl = await redis.ttl(key);
    return ttl > 0 ? ttl : 0;
  },

  // Rate limiting: Track failed OTP attempts
  async trackFailedAttempt(phone) {
    const redis = getRedisClient();
    if (!redis) return 1; // Simplified for memory store

    const key = `${OTP_ATTEMPT_PREFIX}${phone}`;
    const attempts = await redis.incr(key);

    if (attempts === 1) {
      // Set expiry on first attempt
      await redis.expire(key, ATTEMPT_WINDOW);
    }

    return attempts;
  },

  // Check if user has exceeded OTP attempts
  async isRateLimited(phone) {
    const redis = getRedisClient();
    if (!redis) return false;

    const key = `${OTP_ATTEMPT_PREFIX}${phone}`;
    const attempts = await redis.get(key);

    return attempts && parseInt(attempts) >= MAX_OTP_ATTEMPTS;
  },

  // Rate limiting: Track OTP request frequency
  async canRequestOTP(phone) {
    const redis = getRedisClient();
    if (!redis) return { allowed: true };

    // Check if OTP already exists
    const otpExists = await this.otpExists(phone);
    if (otpExists) {
      const ttl = await this.getOTPTTL(phone);
      return {
        allowed: false,
        reason: "OTP already sent",
        retryAfter: ttl,
      };
    }

    // Check rate limiting
    const isLimited = await this.isRateLimited(phone);
    if (isLimited) {
      const key = `${OTP_ATTEMPT_PREFIX}${phone}`;
      const ttl = await redis.ttl(key);
      return {
        allowed: false,
        reason: "Too many attempts",
        retryAfter: ttl,
      };
    }

    return { allowed: true };
  },
};
