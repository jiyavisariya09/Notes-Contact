const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const config = require('../config/database');
const transporter = require('../config/mailer');

// In-memory store for reset tokens: { token -> { userId, expires } }
const resetTokens = {};

// Helpers
const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const isValidPassword = (p) => typeof p === 'string' && p.length >= 8;

router.post('/register', async (req, res) => {
  try {
    const { name, email, username, password } = req.body;
    if (!username || typeof username !== 'string' || username.trim().length < 3)
      return res.json({ success: false, msg: 'Username must be at least 3 characters.' });
    if (!isValidEmail(email))
      return res.json({ success: false, msg: 'Valid email is required.' });
    if (!isValidPassword(password))
      return res.json({ success: false, msg: 'Password must be at least 8 characters.' });

    const existingEmail = await User.getUserByEmail(String(email).trim().toLowerCase());
    if (existingEmail) return res.json({ success: false, msg: 'Email already in use.' });
    const existingUsername = await User.getUserByUsername(String(username).trim().toLowerCase());
    if (existingUsername) return res.json({ success: false, msg: 'Username already taken.' });

    const verifyToken = crypto.randomBytes(20).toString('hex');
    const newUser = new User({
      name: name ? String(name).trim().slice(0, 100) : '',
      email: String(email).trim().toLowerCase(),
      username: String(username).trim().toLowerCase(),
      password,
      isVerified: false,
      verifyToken,
      verifyTokenExpires: new Date(Date.now() + 3600000)
    });
    await User.addUser(newUser);

    const emailHtml = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>Verify your email</title></head>
<body style="margin:0;padding:0;background:#f7f7f5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f5;padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
        <tr><td align="center" style="padding-bottom:24px;">
          <span style="display:inline-block;background:#4a7c59;color:#fff;font-size:13px;font-weight:600;letter-spacing:0.06em;padding:5px 14px;border-radius:20px;">NOTES &amp; CONTACTS</span>
        </td></tr>
        <tr><td style="background:#ffffff;border:1px solid #e8e8e4;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,0.06);overflow:hidden;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding:28px 32px 24px;border-bottom:1px solid #e8e8e4;">
              <p style="margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:0.08em;color:#888880;text-transform:uppercase;">Email Verification</p>
              <h1 style="margin:0;font-size:22px;font-weight:600;color:#1a1a1a;line-height:1.3;">Verify your email address</h1>
            </td></tr>
            <tr><td style="padding:28px 32px;">
              <p style="margin:0 0 20px;font-size:14px;color:#1a1a1a;line-height:1.6;">Hi <strong>${newUser.name || newUser.username}</strong>,</p>
              <p style="margin:0 0 24px;font-size:14px;color:#555550;line-height:1.6;">Thanks for signing up! Enter the verification token below to activate your account. It expires in <strong>1 hour</strong>.</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr><td align="center" style="background:#eef4f0;border:1px solid #c8dece;border-radius:8px;padding:20px;">
                  <p style="margin:0 0 6px;font-size:11px;font-weight:600;letter-spacing:0.08em;color:#4a7c59;text-transform:uppercase;">Your Verification Token</p>
                  <p style="margin:0;font-size:15px;font-weight:600;color:#1a1a1a;letter-spacing:0.04em;word-break:break-all;font-family:monospace;">${verifyToken}</p>
                </td></tr>
              </table>
              <p style="margin:0;font-size:13px;color:#888880;line-height:1.6;">If you did not create an account, you can safely ignore this email.</p>
            </td></tr>
            <tr><td style="padding:16px 32px;border-top:1px solid #e8e8e4;background:#f7f7f5;">
              <p style="margin:0;font-size:12px;color:#888880;">Token expires in 1 hour &nbsp;&middot;&nbsp; Notes &amp; Contacts App</p>
            </td></tr>
          </table>
        </td></tr>
        <tr><td align="center" style="padding-top:20px;">
          <p style="margin:0;font-size:12px;color:#aaaaaa;">You're receiving this because you created an account on Notes &amp; Contacts.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await transporter.sendMail({
      from: `"Notes & Contacts" <${process.env.MAIL_USER}>`,
      to: newUser.email,
      subject: 'Verify your email — Notes & Contacts',
      text: `Hi ${newUser.name || newUser.username},\n\nYour verification token is:\n\n${verifyToken}\n\nIt expires in 1 hour.`,
      html: emailHtml
    });

    res.json({ success: true, msg: 'Account created. Check your email for the verification token.' });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

router.post('/verify-email', async (req, res) => {
  try {
    const { username, token } = req.body;
    if (!token || typeof token !== 'string')
      return res.json({ success: false, msg: 'Verification token is required.' });
    const user = await User.getUserByUsername(String(username).trim().toLowerCase());
    if (!user) return res.json({ success: false, msg: 'User not found.' });
    if (user.isVerified) return res.json({ success: false, msg: 'Account already verified.' });
    if (user.verifyToken !== token || user.verifyTokenExpires < new Date())
      return res.json({ success: false, msg: 'Token is invalid or expired.' });
    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpires = undefined;
    await user.save();
    const jwtToken = jwt.sign(user.toJSON(), config.secret, { expiresIn: 604800 });
    res.json({ success: true, token: jwtToken, user: { id: user._id, name: user.name, username: user.username, email: user.email } });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

router.post('/authenticate', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.json({ succes: false, msg: 'Username and password are required.' });

    const user = await User.getUserByUsername(String(username).trim().toLowerCase());
    if (!user) return res.json({ succes: false, msg: 'User not found.' });

    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) return res.json({ succes: false, msg: 'Wrong password.' });

    if (!user.isVerified) return res.json({ succes: false, msg: 'Please verify your email before signing in.' });

    const token = jwt.sign(user.toJSON(), config.secret, { expiresIn: 604800 });
    res.json({
      succes: true,
      token,
      user: { id: user._id, name: user.name, username: user.username, email: user.email }
    });
  } catch (err) {
    res.json({ succes: false, msg: err.message });
  }
});

router.get('/profile', passport.authenticate('jwt', { session: false }), (req, res) => {
  res.json({ user: { _id: req.user._id, name: req.user.name, username: req.user.username, email: req.user.email, isPublic: req.user.isPublic } });
});

router.put('/profile', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const user = await User.getUserById(req.user._id);
    if (!user) return res.json({ success: false, msg: 'User not found.' });

    if (req.body.email !== undefined) {
      if (!isValidEmail(req.body.email))
        return res.json({ success: false, msg: 'Valid email is required.' });
      const email = String(req.body.email).trim().toLowerCase();
      if (email !== user.email) {
        const existing = await User.getUserByEmail(email);
        if (existing && existing._id.toString() !== user._id.toString())
          return res.json({ success: false, msg: 'Email already in use.' });
        user.email = email;
      }
    }

    if (req.body.name !== undefined)
      user.name = String(req.body.name).trim().slice(0, 100);

    if (req.body.isPublic !== undefined)
      user.isPublic = Boolean(req.body.isPublic);

    if (req.body.newPassword) {
      if (!isValidPassword(req.body.newPassword))
        return res.json({ success: false, msg: 'New password must be at least 8 characters.' });
      if (!req.body.currentPassword)
        return res.json({ success: false, msg: 'Current password is required to set a new one.' });
      const match = await User.comparePassword(req.body.currentPassword, user.password);
      if (!match) return res.json({ success: false, msg: 'Current password is incorrect.' });
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.newPassword, salt);
    }

    await user.save();
    res.json({ success: true, msg: 'Profile updated.', user: { id: user._id, name: user.name, username: user.username, email: user.email, isPublic: user.isPublic } });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Get all public profiles (excluding the requesting user)
router.get('/public', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const users = await User.find({ isPublic: true, _id: { $ne: req.user._id } })
      .select('name username email');
    res.json({ success: true, users });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    if (!isValidEmail(req.body.email))
      return res.json({ success: false, msg: 'Valid email is required.' });
    const user = await User.getUserByEmail(String(req.body.email).trim().toLowerCase());
    // Always respond the same way — don't reveal if email exists
    if (!user) return res.json({ success: true, msg: 'If that email is registered, a reset token has been sent.' });
    const token = crypto.randomBytes(20).toString('hex');
    resetTokens[token] = { userId: user._id.toString(), expires: Date.now() + 3600000 };
    const emailHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset your password</title>
</head>
<body style="margin:0;padding:0;background:#f7f7f5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f5;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">

          <!-- Logo / App name -->
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <span style="display:inline-block;background:#4a7c59;color:#fff;font-size:13px;font-weight:600;letter-spacing:0.06em;padding:5px 14px;border-radius:20px;">NOTES &amp; CONTACTS</span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#ffffff;border:1px solid #e8e8e4;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,0.06);overflow:hidden;">

              <!-- Card header -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:28px 32px 24px;border-bottom:1px solid #e8e8e4;">
                    <p style="margin:0 0 8px;font-size:11px;font-weight:600;letter-spacing:0.08em;color:#888880;text-transform:uppercase;">Password Reset</p>
                    <h1 style="margin:0;font-size:22px;font-weight:600;color:#1a1a1a;line-height:1.3;">Reset your password</h1>
                  </td>
                </tr>
              </table>

              <!-- Card body -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:28px 32px;">
                    <p style="margin:0 0 20px;font-size:14px;color:#1a1a1a;line-height:1.6;">Hi <strong>${user.name || user.username}</strong>,</p>
                    <p style="margin:0 0 24px;font-size:14px;color:#555550;line-height:1.6;">We received a request to reset the password for your account. Use the token below to set a new password. It expires in <strong>1 hour</strong>.</p>

                    <!-- Token box -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                      <tr>
                        <td align="center" style="background:#eef4f0;border:1px solid #c8dece;border-radius:8px;padding:20px;">
                          <p style="margin:0 0 6px;font-size:11px;font-weight:600;letter-spacing:0.08em;color:#4a7c59;text-transform:uppercase;">Your Reset Token</p>
                          <p style="margin:0;font-size:15px;font-weight:600;color:#1a1a1a;letter-spacing:0.04em;word-break:break-all;font-family:monospace;">${token}</p>
                        </td>
                      </tr>
                    </table>

                    <p style="margin:0 0 8px;font-size:13px;color:#555550;line-height:1.6;">Go to the reset password page and paste this token along with your new password.</p>
                    <p style="margin:0;font-size:13px;color:#888880;line-height:1.6;">If you did not request a password reset, you can safely ignore this email. Your password will not change.</p>
                  </td>
                </tr>
              </table>

              <!-- Card footer -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:16px 32px;border-top:1px solid #e8e8e4;background:#f7f7f5;">
                    <p style="margin:0;font-size:12px;color:#888880;">This token expires in 1 hour &nbsp;&middot;&nbsp; Notes &amp; Contacts App</p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Bottom note -->
          <tr>
            <td align="center" style="padding-top:20px;">
              <p style="margin:0;font-size:12px;color:#aaaaaa;">You're receiving this because a password reset was requested for your account.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    await transporter.sendMail({
      from: `"Notes & Contacts" <${process.env.MAIL_USER}>`,
      to: user.email,
      subject: 'Reset your password',
      text: `Hi ${user.name || user.username},\n\nYour password reset token is:\n\n${token}\n\nIt expires in 1 hour. If you did not request this, ignore this email.`,
      html: emailHtml
    });
    res.json({ success: true, msg: 'If that email is registered, a reset link has been sent.' });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    if (!req.body.token || typeof req.body.token !== 'string')
      return res.json({ success: false, msg: 'Reset token is required.' });
    if (!isValidPassword(req.body.password))
      return res.json({ success: false, msg: 'Password must be at least 8 characters.' });

    const entry = resetTokens[req.body.token];
    if (!entry || entry.expires < Date.now())
      return res.json({ success: false, msg: 'Token is invalid or expired.' });

    const user = await User.getUserById(entry.userId);
    if (!user) return res.json({ success: false, msg: 'User not found.' });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
    await user.save();
    delete resetTokens[req.body.token];
    res.json({ success: true, msg: 'Password reset successfully.' });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

module.exports = router;
