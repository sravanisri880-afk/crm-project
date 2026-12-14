import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

function createTransport() {
  if (!env.SMTP_HOST) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS,
          }
        : undefined,
  });
}

async function send(options: EmailOptions): Promise<void> {
  const transport = createTransport();
  if (!transport) {
    if (env.NODE_ENV === 'production') {
      throw new Error('SMTP_HOST is not configured');
    }
    console.info(`[email] ${options.to}: ${options.subject}`);
    console.info(options.text);
    return;
  }

  await transport.sendMail({
    from: env.SMTP_FROM,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });
}

function emailLayout(title: string, body: string): string {
  return `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#172b4d">
      <div style="background:#0b1f33;color:#fff;padding:24px">
        <strong>Quantum Digital Labs Pvt Ltd</strong>
      </div>
      <div style="border:1px solid #dfe3e8;border-top:0;padding:24px">
        <h2>${title}</h2>
        ${body}
        <p style="color:#64748b;font-size:13px;margin-top:24px">
          This message was sent by Quantum Digital Labs Pvt Ltd.
        </p>
      </div>
    </div>
  `;
}

export const emailService = {
  async sendEmployeeCredentials(
    to: string,
    firstName: string,
    email: string,
    password: string,
  ): Promise<void> {
    const loginUrl = `${env.CLIENT_URL}/login`;
    const text = `Welcome ${firstName},\n\nYour employee portal account has been created.\nEmployee portal login: ${loginUrl}\nEmail: ${email}\nDefault password: ${password}\n\nPlease sign in and change your default password.`;
    await send({
      to,
      subject: 'Welcome to Quantum Digital Labs — Employee portal login',
      text,
      html: emailLayout(
        'Welcome to the employee portal',
        `<p>Hi ${firstName},</p>
         <p>Your employee portal account has been created.</p>
         <p><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a><br>
         <strong>Email:</strong> ${email}<br>
         <strong>Default password:</strong> ${password}</p>
         <p><a href="${loginUrl}" style="display:inline-block;background:#0d47a1;color:#fff;padding:12px 18px;text-decoration:none;border-radius:6px">Open employee portal</a></p>
         <p>Please sign in and change your default password.</p>`,
      ),
    });
  },

  async sendLoginAlert(to: string, firstName: string): Promise<void> {
    await send({
      to,
      subject: 'New sign-in to Quantum Digital Labs',
      text: `Hi ${firstName},\n\nA new sign-in to your Quantum Digital Labs account was detected.`,
      html: emailLayout(
        'New sign-in detected',
        `<p>Hi ${firstName},</p>
         <p>A new sign-in to your Quantum Digital Labs account was detected.</p>
         <p>If this was not you, reset your password immediately.</p>`,
      ),
    });
  },

  async sendPasswordReset(to: string, firstName: string, token: string): Promise<void> {
    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(token)}`;
    const text = `Hi ${firstName},\n\nUse this link to reset your password:\n${resetUrl}\n\nThis link expires in 1 hour.`;
    await send({
      to,
      subject: 'Reset your Quantum Digital Labs password',
      text,
      html: emailLayout(
        'Reset your password',
        `<p>Hi ${firstName},</p>
         <p>Use the button below to reset your password. This link expires in 1 hour.</p>
         <p><a href="${resetUrl}" style="display:inline-block;background:#0d47a1;color:#fff;padding:12px 18px;text-decoration:none;border-radius:6px">Reset password</a></p>
         <p>Or copy this link:<br><a href="${resetUrl}">${resetUrl}</a></p>`,
      ),
    });
  },

  async sendPasswordChanged(to: string, firstName: string): Promise<void> {
    await send({
      to,
      subject: 'Your Quantum Digital Labs password changed',
      text: `Hi ${firstName},\n\nYour password was changed successfully.`,
      html: emailLayout(
        'Password changed',
        `<p>Hi ${firstName},</p><p>Your password was changed successfully.</p>`,
      ),
    });
  },

  async sendTaskAssigned(
    to: string,
    assigneeName: string,
    taskTitle: string,
    assignedByName: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Task assigned: ${taskTitle}`,
      text: `Hi ${assigneeName},\n\n${assignedByName} assigned you the task "${taskTitle}".`,
      html: emailLayout(
        'A task was assigned to you',
        `<p>Hi ${assigneeName},</p>
         <p><strong>${assignedByName}</strong> assigned you the task <strong>${taskTitle}</strong>.</p>`,
      ),
    });
  },

  async sendTaskAssignmentConfirmation(
    to: string,
    projectManagerName: string,
    assigneeName: string,
    taskTitle: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Task assignment confirmed: ${taskTitle}`,
      text: `Hi ${projectManagerName},\n\nYou assigned the task "${taskTitle}" to ${assigneeName}.`,
      html: emailLayout(
        'Task assignment confirmed',
        `<p>Hi ${projectManagerName},</p>
         <p>You assigned the task <strong>${taskTitle}</strong> to <strong>${assigneeName}</strong>.</p>`,
      ),
    });
  },

  async sendTaskStatusUpdated(
    to: string,
    recipientName: string,
    taskTitle: string,
    oldStatus: string,
    newStatus: string,
    updatedByName: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Task status updated: ${taskTitle}`,
      text: `Hi ${recipientName},\n\nTask "${taskTitle}" status changed from ${oldStatus} to ${newStatus} by ${updatedByName}.`,
      html: emailLayout(
        'Task status updated',
        `<p>Hi ${recipientName},</p>
         <p>Task <strong>${taskTitle}</strong> status changed from <strong>${oldStatus}</strong> to <strong>${newStatus}</strong> by <strong>${updatedByName}</strong>.</p>`,
      ),
    });
  },

  async sendTicketCreated(
    to: string,
    recipientName: string,
    ticketSubject: string,
    ticketNumber: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Ticket created: ${ticketSubject}`,
      text: `Hi ${recipientName},\n\nTicket ${ticketNumber} "${ticketSubject}" was created.`,
      html: emailLayout(
        'Ticket created',
        `<p>Hi ${recipientName},</p>
         <p>Ticket <strong>${ticketNumber}</strong> "${ticketSubject}" was created.</p>`,
      ),
    });
  },

  async sendTicketAssigned(
    to: string,
    assigneeName: string,
    ticketSubject: string,
    ticketNumber: string,
    assignedByName: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Ticket assigned: ${ticketSubject}`,
      text: `Hi ${assigneeName},\n\n${assignedByName} assigned ticket ${ticketNumber} "${ticketSubject}" to you.`,
      html: emailLayout(
        'A ticket was assigned to you',
        `<p>Hi ${assigneeName},</p>
         <p><strong>${assignedByName}</strong> assigned ticket <strong>${ticketNumber}</strong> "${ticketSubject}" to you.</p>`,
      ),
    });
  },

  async sendTicketAssignmentConfirmation(
    to: string,
    adminName: string,
    assigneeName: string,
    ticketSubject: string,
    ticketNumber: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Ticket assignment confirmed: ${ticketSubject}`,
      text: `Hi ${adminName},\n\nYou assigned ticket ${ticketNumber} "${ticketSubject}" to ${assigneeName}.`,
      html: emailLayout(
        'Ticket assignment confirmed',
        `<p>Hi ${adminName},</p>
         <p>You assigned ticket <strong>${ticketNumber}</strong> "${ticketSubject}" to <strong>${assigneeName}</strong>.</p>`,
      ),
    });
  },

  async sendTicketStatusUpdated(
    to: string,
    recipientName: string,
    ticketSubject: string,
    ticketNumber: string,
    oldStatus: string,
    newStatus: string,
    updatedByName: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Ticket status updated: ${ticketSubject}`,
      text: `Hi ${recipientName},\n\nTicket ${ticketNumber} "${ticketSubject}" status changed from ${oldStatus} to ${newStatus} by ${updatedByName}.`,
      html: emailLayout(
        'Ticket status updated',
        `<p>Hi ${recipientName},</p>
         <p>Ticket <strong>${ticketNumber}</strong> "${ticketSubject}" status changed from <strong>${oldStatus}</strong> to <strong>${newStatus}</strong> by <strong>${updatedByName}</strong>.</p>`,
      ),
    });
  },

  async sendLeaveRequest(
    to: string,
    recipientName: string,
    employeeName: string,
    leaveType: string,
    from: string,
    toDate: string,
  ): Promise<void> {
    await send({
      to,
      subject: `Leave request: ${employeeName}`,
      text: `Hi ${recipientName},\n\n${employeeName} requested ${leaveType} leave from ${from} to ${toDate}.`,
      html: emailLayout(
        'Leave request submitted',
        `<p>Hi ${recipientName},</p>
         <p><strong>${employeeName}</strong> requested <strong>${leaveType}</strong> leave from <strong>${from}</strong> to <strong>${toDate}</strong>.</p>`,
      ),
    });
  },

  async sendLeaveStatus(
    to: string,
    recipientName: string,
    leaveType: string,
    from: string,
    toDate: string,
    status: 'APPROVED' | 'PENDING',
  ): Promise<void> {
    const approved = status === 'APPROVED';
    const title = approved ? 'Leave approved' : 'Leave request updated';
    const subject = approved
      ? `Leave approved: ${leaveType}`
      : `Leave request updated: ${leaveType}`;
    const statusText = approved
      ? 'was approved'
      : 'has been moved back to pending for review';
    await send({
      to,
      subject,
      text: `Hi ${recipientName},\n\nYour ${leaveType} leave request from ${from} to ${toDate} ${statusText}.`,
      html: emailLayout(
        title,
        `<p>Hi ${recipientName},</p>
         <p>Your <strong>${leaveType}</strong> leave request from <strong>${from}</strong> to <strong>${toDate}</strong> ${statusText}.</p>`,
      ),
    });
  },
};
