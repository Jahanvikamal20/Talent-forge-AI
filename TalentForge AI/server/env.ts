import dotenv from "dotenv";

dotenv.config();

console.log("ENV LOADED FIRST:", {
  DB: process.env.DATABASE_URL,
  KEY: process.env.GROQ_API_KEY,
});
