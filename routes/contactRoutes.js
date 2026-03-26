const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

router.post('/send', async (req, res) => {
  const { photographerEmail, senderName, senderEmail, message } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      host: "sandbox.smtp.mailtrap.io",
      port: 2525,
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS
      }
    });

    const mailOptions = {
      from: `"${senderName}" <${senderEmail}>`,
      to: photographerEmail,
      subject: `New Inquiry via Pictura: Authentic Gallery`,
      text: `You have a new message from ${senderName} (${senderEmail}):\n\n${message}`,
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Email sent successfully!' });
  } catch (error) {
    console.error("Email Error:", error);
    res.status(500).json({ message: 'Failed to send the email.' });
  }
});

module.exports = router;