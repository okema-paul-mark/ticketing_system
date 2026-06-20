import nodemailer from 'nodemailer';

interface EmailResult {
  success: boolean;
  error?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async sendRegistrationEmail(
    email: string,
    name: string,
    userType: 'HQ Admin' | 'Organizer'
  ): Promise<EmailResult> {
    try {
      const mailOptions = {
        from: `"Bookutu Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Welcome to Bookutu - ${userType} Registration`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Welcome to Bookutu!</h1>
              </div>
              <div class="content">
                <h2>Hello ${name},</h2>
                <p>Thank you for registering as a <strong>${userType}</strong> on the Bookutu platform.</p>
                <p>Your account is now active and ready to use.</p>
                
                ${
                  userType === 'Organizer'
                    ? '<p style="color: #667eea;"><strong>Note:</strong> Your account is pending approval from our HQ team. You will receive an email once it is approved.</p>'
                    : ''
                }
                
                <p>If you have any questions, feel free to contact our support team.</p>
                <p>Welcome aboard! 🎫</p>
              </div>
              <div class="footer">
                <p>© 2025 Bookutu Platform. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Registration email sent to ${email}`);
      return { success: true };
    } catch (error: any) {
      console.error('Error sending registration email:', error);
      return { success: false, error: error.message };
    }
  }

  async sendOrganizerApprovalEmail(
    organizerEmail: string,
    organizerName: string
  ): Promise<EmailResult> {
    try {
      const mailOptions = {
        from: `"Bookutu Platform" <${process.env.EMAIL_USER}>`,
        to: organizerEmail,
        subject: 'Your Organizer Account Has Been Approved!',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Congratulations!</h1>
              </div>
              <div class="content">
                <h2>Hello ${organizerName},</h2>
                <p>Great news! Your organizer account has been <strong>approved</strong> by our HQ team.</p>
                <p>You can now log in to your dashboard and start creating amazing events!</p>
                
                <h3>What's Next?</h3>
                <ul>
                  <li>Log in to your organizer dashboard</li>
                  <li>Complete your profile</li>
                  <li>Create your first event</li>
                  <li>Start selling tickets!</li>
                </ul>
                
                <p>If you have any questions, feel free to reach out to our support team.</p>
                <p>Welcome! 🎫</p>
              </div>
              <div class="footer">
                <p>© 2025 Bookutu Platform. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Approval email sent to ${organizerEmail}`);
      return { success: true };
    } catch (error: any) {
      console.error('Error sending approval email:', error);
      return { success: false, error: error.message };
    }
  }

  async sendOrganizerRejectionEmail(
    organizerEmail: string,
    organizerName: string,
    reason: string
  ): Promise<EmailResult> {
    try {
      const mailOptions = {
        from: `"Bookutu Platform" <${process.env.EMAIL_USER}>`,
        to: organizerEmail,
        subject: 'Update on Your Organizer Application',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #f56565; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Application Update</h1>
              </div>
              <div class="content">
                <h2>Hello ${organizerName},</h2>
                <p>Thank you for your interest in becoming an organizer on the Bookutu platform.</p>
                <p>After careful review, we are unable to approve your application at this time.</p>
                
                <h3>Reason:</h3>
                <p>${reason}</p>
                
                <p>If you believe this was a mistake or would like to reapply with additional information, please contact our support team.</p>
                
                <p>Thank you for your understanding.</p>
              </div>
              <div class="footer">
                <p>© 2025 Bookutu Platform. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Rejection email sent to ${organizerEmail}`);
      return { success: true };
    } catch (error: any) {
      console.error('Error sending rejection email:', error);
      return { success: false, error: error.message };
    }
  }

  async sendOrganizerPendingApprovalEmail(
    adminEmail: string,
    organizer: any
  ): Promise<EmailResult> {
    try {
      const mailOptions = {
        from: `"Bookutu Platform" <${process.env.EMAIL_USER}>`,
        to: adminEmail,
        subject: 'New Organizer Registration Pending Approval',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #667eea; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>New Organizer Pending Approval</h1>
              </div>
              <div class="content">
                <h2>New Registration Alert</h2>
                <p>A new organizer has registered and is awaiting approval:</p>
                
                <h3>Organization Details:</h3>
                <ul>
                  <li><strong>Organization Name:</strong> ${organizer.organizationName}</li>
                  <li><strong>Email:</strong> ${organizer.email}</li>
                  <li><strong>Phone:</strong> ${organizer.phoneNumber}</li>
                  <li><strong>Address:</strong> ${organizer.organizationAddress || 'N/A'}</li>
                </ul>
                
                <p>Please review and approve or reject this organizer in the admin dashboard.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Pending approval notification sent to ${adminEmail}`);
      return { success: true };
    } catch (error: any) {
      console.error('Error sending pending approval notification:', error);
      return { success: false, error: error.message };
    }
  }
}

export const emailService = new EmailService();
