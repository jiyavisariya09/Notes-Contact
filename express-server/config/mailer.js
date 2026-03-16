require('dotenv').config();
const nodemailer = require('nodemailer');

function getTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS
    }
  });
}

module.exports = {
  sendMail: (options) => getTransporter().sendMail(options)
};
