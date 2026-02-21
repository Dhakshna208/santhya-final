const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");
const Request = require("./models/Request");

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await User.deleteMany({});
    await Request.deleteMany({});

    const hashedPassword = await bcrypt.hash("password123", 10);

    const users = await User.insertMany([
      {
        name: "Ava Thompson",
        email: "ava@example.com",
        password: hashedPassword,
        skills: ["First Aid", "Driving"],
        location: "Campus North"
      },
      {
        name: "Liam Carter",
        email: "liam@example.com",
        password: hashedPassword,
        skills: ["Tutoring", "Coding"],
        location: "Campus South"
      },
      {
        name: "Sophia Reed",
        email: "sophia@example.com",
        password: hashedPassword,
        skills: ["Counseling", "Cooking"],
        location: "Campus Center"
      }
    ]);

    await Request.insertMany([
      {
        title: "Need help moving dorm furniture",
        description: "Looking for someone to help move a desk to another room.",
        category: "physical",
        urgency: "today",
        location: "Campus North",
        postedBy: users[0]._id
      },
      {
        title: "Math tutoring for calculus",
        description: "Struggling with derivatives, need a quick tutoring session.",
        category: "educational",
        urgency: "this week",
        location: "Campus South",
        postedBy: users[1]._id
      },
      {
        title: "Laptop troubleshooting",
        description: "My laptop won't connect to Wi-Fi. Need tech help.",
        category: "technical",
        urgency: "now",
        location: "Campus Center",
        postedBy: users[2]._id
      },
      {
        title: "Looking for someone to chat",
        description: "Feeling stressed before exams, would love a friendly chat.",
        category: "emotional",
        urgency: "today",
        location: "Campus Center",
        postedBy: users[2]._id
      },
      {
        title: "Grocery pickup assistance",
        description: "Need help picking up groceries from the campus store.",
        category: "other",
        urgency: "this week",
        location: "Campus North",
        postedBy: users[0]._id
      }
    ]);

    console.log("Seed data created successfully");
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed data", error);
    process.exit(1);
  }
};

seedData();
