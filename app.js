const express = require('express');
const nodemailer = require('nodemailer');
const qrcode = require('qrcode');
const app = express();

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send(`
        <div style="font-family:sans-serif; max-width:400px; margin:50px auto; padding:30px; border:1px solid #ddd; border-radius:15px; box-shadow:0 4px 15px rgba(0,0,0,0.1);">
            <h2 style="color:#1a73e8; text-align:center;">VIT Registration</h2>
            <form action="/register" method="POST">
                <input type="text" name="name" placeholder="Full Name" style="width:100%; padding:12px; margin:10px 0; border:1px solid #ccc; border-radius:8px;" required>
                <input type="email" name="email" placeholder="Gmail Address" style="width:100%; padding:12px; margin:10px 0; border:1px solid #ccc; border-radius:8px;" required>
                <input type="text" name="event" placeholder="Event Name" style="width:100%; padding:12px; margin:10px 0; border:1px solid #ccc; border-radius:8px;" required>
                <button type="submit" style="width:100%; padding:12px; background:#1a73e8; color:white; border:none; border-radius:8px; font-weight:bold; cursor:pointer;">Register Now</button>
            </form>
        </div>
    `);
});

app.post('/register', async (req, res) => {
    const { name, email, event } = req.body;
    try {
        const qrImage = await qrcode.toDataURL(`Student: ${name}, Event: ${event}`);
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: `VIT Ticket: ${event}`,
            html: `<h3>Success!</h3><p>Hi ${name}, your ticket for <b>${event}</b> is ready.</p><img src="${qrImage}">`,
            attachments: [{ filename: 'ticket.png', content: qrImage.split("base64,")[1], encoding: 'base64' }]
        });
        res.send("<center><h1 style='color:green;'>Success!</h1><p>Check your Gmail inbox.</p></center>");
    } catch (err) { res.status(500).send("Error: " + err.message); }
});

app.listen(process.env.PORT || 10000);
