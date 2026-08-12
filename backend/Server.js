const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Bulk Mail Backend is running!"
  });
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
        success: false,
        message: "Subject and body are required"
      });
    }

    if (!recipients || recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No recipients found"
      });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(500).json({
        success: false,
        message: "Email environment variables are missing"
      });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.verify();

    console.log("Gmail connection successful!");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: recipients.join(","),
      subject: subject,
      text: body
    });

    console.log("EMAIL SENT:", info.messageId);

    return res.status(200).json({
      success: true,
      message: `Email sent successfully to ${recipients.length} recipients.`
    });

  } catch (error) {
    console.error("EMAIL ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Email sending failed"
    });
  }
});

// Local development only
if (process.env.NODE_ENV !== "production") {
  app.listen(5000, () => {
    console.log("================================");
    console.log("Backend running!");
    console.log("http://localhost:5000");
    console.log("================================");
  });
}

module.exports = app;