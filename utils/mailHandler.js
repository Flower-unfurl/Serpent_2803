const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525,
    secure: false, // Use true for port 465, false for port 587
    auth: {
        user: process.env.MAILTRAP_USER || "",
        pass: process.env.MAILTRAP_PASS || "",
    },
});

module.exports = {
    sendMail: async (to,url) => {
        const info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: to,
            subject: "RESET PASSWORD REQUEST",
            text: "lick vo day de doi pass", // Plain-text version of the message
            html: "lick vo <a href="+url+">day</a> de doi pass", // HTML version of the message
        });

        console.log("Message sent:", info.messageId);
    },
    sendPasswordMail: async (to, username, password) => {
        const info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: to,
            subject: "Your New Account Password",
            text: `Hello ${username},\n\nYour account has been created. Here is your password: ${password}\n\nPlease keep this password safe and consider changing it after your first login.\n\nBest regards,\nAdmin Team`,
            html: `
                <h2>Welcome ${username}!</h2>
                <p>Your account has been created successfully.</p>
                <p><strong>Your password is:</strong> <code>${password}</code></p>
                <p>Please keep this password safe and consider changing it after your first login.</p>
                <br>
                <p>Best regards,<br>Admin Team</p>
            `,
        });

        console.log("Password email sent:", info.messageId);
        return info;
    }
}