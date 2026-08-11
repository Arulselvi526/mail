const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Bulk Mail Backend is running!");
});

app.post("/sendmail", async (req, res) => {
  try {
    const { subject, body, recipients } = req.body;

    console.log("================================");
    console.log("SEND MAIL REQUEST");
    console.log("Subject:", subject);
    console.log("Recipients:", recipients);
    console.log("Number of recipients:", recipients?.length);
    console.log("================================");

    if (!subject || !body) {
      return res.status(400).json({
        message: "Subject and body are required",
      });
    }

    if (!recipients || recipients.length === 0) {
      return res.status(400).json({
        message: "No recipients found",
      });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    console.log("Checking Gmail connection...");

    await transporter.verify();

    console.log("Gmail connection successful!");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: recipients.join(","),
      subject: subject,
      text: body,
    });

    console.log("EMAIL SENT:", info.messageId);

    res.status(200).json({
      success: true,
      message: `Email sent successfully to ${recipients.length} recipients.`,
    });

  } catch (error) {
    console.error("================================");
    console.error("EMAIL ERROR:");
    console.error(error);
    console.error("================================");

    res.status(500).json({
      success: false,
      message: error.message || "Email sending failed",
    });
  }
});

app.listen(5000, () => {
  console.log("================================");
  console.log("Backend running!");
  console.log("http://localhost:5000");
  console.log("================================");
});