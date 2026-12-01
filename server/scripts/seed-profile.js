import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { User, Profile } from "../src/models/index.js";

const envPath = fileURLToPath(new URL("../.env", import.meta.url));
dotenv.config({ path: envPath });

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run seed:profile -- your-login-email@example.com");
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Configure server/.env first.");
  process.exit(1);
}

const profileSeed = {
  fullName: "Kabeerul Ali",
  email: "kabeerulali@gmail.com",
  location: "Faridabad, Haryana, India",
  headline: "Full-Stack Developer | MERN Stack | Computer Science Engineer",
  summary: "Full-Stack MERN Developer and Computer Science Engineer focused on building useful, polished web experiences. Works across responsive React interfaces, Node.js and Express REST APIs, MongoDB/Mongoose data models, authentication flows, and third-party integrations. Values maintainable code, clear user experiences, practical problem-solving, debugging, and continuous learning.",
  skills: [
    "JavaScript", "React", "Node.js", "Express.js", "MongoDB", "Mongoose",
    "HTML5", "CSS3", "REST APIs", "JWT Authentication", "bcrypt",
    "Vite", "React Router", "Cloudinary", "Multer",
    "Java", "C", "Python", "PHP", "R"
  ],
  preferredRoles: [
    "MERN Stack Developer",
    "Full-Stack Developer",
    "React Developer",
    "Node.js Developer"
  ],
  preferredLocations: [
    "Faridabad",
    "Delhi NCR",
    "Remote"
  ],
  links: {
    github: "https://github.com/kabeerul-ali",
    linkedin: "https://linkedin.com/in/kabeerul-ali"
  },
  notes: [
    "Profile and portfolio source: https://github.com/kabeerul-ali/kabeerul-ali",
    "Portfolio README describes 10 published projects (display order 0-3 and 5-10; display order 4 intentionally omitted).",
    "Project highlights: Hyperlocal Grocery Marketplace (MERN modular-monolith; product/inventory implementation documented in progress); School Management System (role-based academic administration); Kabeer Manager (AI-assisted creative operations with Instagram/YouTube workflows); Kabeer Library (digital reading with premium access); MailFlow (email campaign and Gmail reply manager); Claude AI Workspace (AWS Bedrock-backed chat/notes); Cosmic Explorer (astronomy education); Weather Forecast (Open-Meteo); Currency Converter; World Explorer (static educational website).",
    "Additional project integrations/technologies documented across the portfolio include Razorpay, Cloudinary, Nodemailer, SMTP, IMAP, Google APIs, Groq AI, AWS Bedrock, NASA APIs, Open-Meteo, Recharts, and REST APIs. These are recorded as portfolio/project exposure, not assumed expert-level proficiency.",
    "Contact details published in the portfolio: kabeerulali@gmail.com; GitHub https://github.com/kabeerul-ali; LinkedIn https://linkedin.com/in/kabeerul-ali.",
    "Phone number, formal employment history, years of professional experience, education institution, graduation year, and a personal portfolio website were not specified in the README and have intentionally not been invented."
  ].join("\n")
};

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error(`No Job Hunter account found for ${email}. Sign in/register with this email first, or pass the email used by your Job Hunter account.`);
  }

  let profile = await Profile.findOne({ user: user._id });
  if (!profile) profile = new Profile({ user: user._id });

  // Fill only blank fields so existing user-entered profile information is preserved.
  for (const [key, value] of Object.entries(profileSeed)) {
    const current = profile.get(key);
    const blank = current == null || current === "" ||
      (Array.isArray(current) && current.length === 0) ||
      (key === "links" && current && Object.values(current.toObject?.() ?? current).every((v) => !v));
    if (blank) profile.set(key, value);
    else if (key === "links") {
      const currentLinks = current.toObject?.() ?? current;
      for (const [linkKey, linkValue] of Object.entries(value)) {
        if (!currentLinks[linkKey]) profile.set(`links.${linkKey}`, linkValue);
      }
    }
  }

  await profile.save();
  console.log(`Profile seeded for Job Hunter account: ${user.email}`);
  console.log("Existing non-empty profile fields were preserved.");
} catch (error) {
  console.error("Profile seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
