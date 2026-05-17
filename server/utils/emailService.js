const nodemailer = require('nodemailer');
const Reminder = require('../models/Reminder');
const User = require('../models/User');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: { rejectUnauthorized: false }
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'RealEstate SaaS <noreply@example.com>',
      to,
      subject,
      html,
      text
    });
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email send error:', err.message);
    return { success: false, error: err.message };
  }
};

const sendLeadNotificationEmail = async (agent, lead, property) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><style>
      body { font-family: 'Segoe UI', sans-serif; background: #f4f6f9; margin: 0; padding: 20px; }
      .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
      .header { background: linear-gradient(135deg, #1a3c5e, #2d6a9f); padding: 30px; text-align: center; color: white; }
      .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
      .body { padding: 30px; }
      .alert-badge { display: inline-block; background: #ff6b35; color: white; padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
      .info-card { background: #f8fafc; border-left: 4px solid #2d6a9f; padding: 16px; border-radius: 8px; margin: 16px 0; }
      .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
      .info-row:last-child { border-bottom: none; }
      .label { color: #666; font-size: 13px; }
      .value { font-weight: 600; color: #1a3c5e; }
      .btn { display: inline-block; background: linear-gradient(135deg, #ff6b35, #f7931e); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; margin-top: 20px; }
      .footer { background: #f8fafc; padding: 20px; text-align: center; color: #999; font-size: 12px; }
    </style></head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏠 New Lead Alert!</h1>
          <p style="margin:8px 0 0; opacity:0.9;">You have a new property enquiry</p>
        </div>
        <div class="body">
          <span class="alert-badge">🔔 New Lead</span>
          <h2 style="color:#1a3c5e; margin-top:0;">Hello ${agent.name},</h2>
          <p>A new lead has been captured for one of your listings. Here are the details:</p>
          
          <div class="info-card">
            <h3 style="margin:0 0 12px; color:#1a3c5e;">Lead Information</h3>
            <div class="info-row"><span class="label">Name</span><span class="value">${lead.name}</span></div>
            <div class="info-row"><span class="label">Email</span><span class="value">${lead.email}</span></div>
            <div class="info-row"><span class="label">Phone</span><span class="value">${lead.phone}</span></div>
            <div class="info-row"><span class="label">Message</span><span class="value">${lead.message || 'No message'}</span></div>
            <div class="info-row"><span class="label">Source</span><span class="value">${lead.source}</span></div>
          </div>
          
          ${property ? `
          <div class="info-card">
            <h3 style="margin:0 0 12px; color:#1a3c5e;">Property Interest</h3>
            <div class="info-row"><span class="label">Property</span><span class="value">${property.title}</span></div>
            <div class="info-row"><span class="label">Price</span><span class="value">₹${property.price?.toLocaleString('en-IN')}</span></div>
            <div class="info-row"><span class="label">Location</span><span class="value">${property.address?.city}</span></div>
          </div>` : ''}
          
          <p>Act fast — hot leads cool quickly! Log in to your dashboard to follow up.</p>
          <a href="${process.env.CLIENT_URL}/leads" class="btn">View Lead in CRM →</a>
        </div>
        <div class="footer">© ${new Date().getFullYear()} RealEstate SaaS · You're receiving this because you're an agent on our platform.</div>
      </div>
    </body>
    </html>
  `;
  
  return sendEmail({
    to: agent.email,
    subject: `🏠 New Lead: ${lead.name} is interested in your property`,
    html
  });
};

const sendDailyReminders = async () => {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  const reminders = await Reminder.find({
    dueDate: { $gte: startOfDay, $lt: endOfDay },
    status: 'pending',
    emailSent: false
  }).populate('assignedTo lead property');
  
  console.log(`📋 Found ${reminders.length} reminders to send today`);
  
  for (const reminder of reminders) {
    if (!reminder.assignedTo?.email) continue;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>
        body { font-family: 'Segoe UI', sans-serif; background: #f4f6f9; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #1a3c5e, #2d6a9f); padding: 30px; text-align: center; color: white; }
        .body { padding: 30px; }
        .reminder-card { background: linear-gradient(135deg, #fff7ed, #fff); border: 2px solid #ff6b35; padding: 20px; border-radius: 12px; margin: 20px 0; }
        .priority-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
        .high { background: #fee2e2; color: #dc2626; }
        .medium { background: #fef9c3; color: #ca8a04; }
        .low { background: #dcfce7; color: #16a34a; }
        .btn { display: inline-block; background: linear-gradient(135deg, #1a3c5e, #2d6a9f); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; margin-top: 20px; }
        .footer { background: #f8fafc; padding: 20px; text-align: center; color: #999; font-size: 12px; }
      </style></head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Follow-Up Reminder</h1>
            <p style="margin:8px 0 0; opacity:0.9;">Good morning! You have tasks due today.</p>
          </div>
          <div class="body">
            <h2 style="color:#1a3c5e;">Hello ${reminder.assignedTo.name},</h2>
            <p>This is your daily reminder for a scheduled follow-up:</p>
            
            <div class="reminder-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="margin:0;color:#1a3c5e;">${reminder.title}</h3>
                <span class="priority-badge ${reminder.priority}">${reminder.priority}</span>
              </div>
              ${reminder.description ? `<p style="color:#555;margin:0 0 12px;">${reminder.description}</p>` : ''}
              <div style="color:#666;font-size:13px;">
                <div>📅 Due: <strong>${new Date(reminder.dueDate).toLocaleDateString('en-IN', {weekday:'long',year:'numeric',month:'long',day:'numeric'})}</strong></div>
                ${reminder.lead ? `<div>👤 Lead: <strong>${reminder.lead.name}</strong></div>` : ''}
                ${reminder.property ? `<div>🏠 Property: <strong>${reminder.property.title}</strong></div>` : ''}
              </div>
            </div>
            
            <a href="${process.env.CLIENT_URL}/reminders" class="btn">View All Reminders →</a>
          </div>
          <div class="footer">© ${new Date().getFullYear()} RealEstate SaaS · Daily Reminder System</div>
        </div>
      </body>
      </html>
    `;
    
    const result = await sendEmail({
      to: reminder.assignedTo.email,
      subject: `⏰ Reminder: ${reminder.title} - Due Today`,
      html
    });
    
    if (result.success) {
      reminder.emailSent = true;
      reminder.emailSentAt = new Date();
      await reminder.save();
    }
  }
  
  return reminders.length;
};

const sendWelcomeEmail = async (user) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><style>
      body { font-family: 'Segoe UI', sans-serif; background: #f4f6f9; margin: 0; padding: 20px; }
      .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
      .header { background: linear-gradient(135deg, #1a3c5e, #2d6a9f); padding: 40px; text-align: center; color: white; }
      .body { padding: 40px; }
      .feature { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
      .icon { font-size: 24px; margin-right: 16px; }
      .btn { display: inline-block; background: linear-gradient(135deg, #ff6b35, #f7931e); color: white; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; margin-top: 24px; font-size: 16px; }
      .footer { background: #f8fafc; padding: 20px; text-align: center; color: #999; font-size: 12px; }
    </style></head>
    <body>
      <div class="container">
        <div class="header">
          <div style="font-size:48px;">🏠</div>
          <h1 style="margin:16px 0 8px;">Welcome to RealEstate SaaS!</h1>
          <p style="opacity:0.9;margin:0;">Your complete real estate management platform</p>
        </div>
        <div class="body">
          <h2 style="color:#1a3c5e;">Hello ${user.name}! 👋</h2>
          <p>Welcome aboard! Your account has been created successfully. Here's what you can do:</p>
          
          <div class="feature"><span class="icon">🏘️</span><div><strong>List Properties</strong><br><small style="color:#666">Add properties with photos, maps, and detailed amenities</small></div></div>
          <div class="feature"><span class="icon">🎯</span><div><strong>Capture Leads</strong><br><small style="color:#666">Track enquiries and manage your lead pipeline</small></div></div>
          <div class="feature"><span class="icon">📊</span><div><strong>CRM Pipeline</strong><br><small style="color:#666">Kanban board to move deals from New → Closed</small></div></div>
          <div class="feature"><span class="icon">📄</span><div><strong>Document Vault</strong><br><small style="color:#666">Secure storage for agreements and deeds</small></div></div>
          <div class="feature"><span class="icon">⏰</span><div><strong>Smart Reminders</strong><br><small style="color:#666">Never miss a follow-up with automated email reminders</small></div></div>
          
          <a href="${process.env.CLIENT_URL}/login" class="btn">Start Managing Properties →</a>
        </div>
        <div class="footer">© ${new Date().getFullYear()} RealEstate SaaS · You're receiving this because you just signed up.</div>
      </div>
    </body>
    </html>
  `;
  
  return sendEmail({
    to: user.email,
    subject: '🏠 Welcome to RealEstate SaaS!',
    html
  });
};

module.exports = { sendEmail, sendLeadNotificationEmail, sendDailyReminders, sendWelcomeEmail };
