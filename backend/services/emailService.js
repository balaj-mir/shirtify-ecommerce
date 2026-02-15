// Email Service Configuration
const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER || 'shirtify.notifications@gmail.com',
            pass: process.env.EMAIL_PASSWORD || 'your-app-password'
        }
    });
};

// Email templates
const emailTemplates = {
    orderConfirmation: (order, user) => ({
        subject: `Order Confirmation - #${order.orderNumber}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .order-details { background: white; padding: 15px; margin: 15px 0; border-radius: 8px; }
                    .item { padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
                    .total { font-size: 18px; font-weight: bold; margin-top: 15px; }
                    .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Order Confirmed!</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${user.name},</p>
                        <p>Thank you for your order! We've received your order and it's being processed.</p>
                        
                        <div class="order-details">
                            <h2>Order #${order.orderNumber}</h2>
                            <p>Order Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
                            
                            <h3>Items:</h3>
                            ${order.items.map(item => `
                                <div class="item">
                                    <strong>${item.productName}</strong><br>
                                    Quantity: ${item.quantity} | Size: ${item.size}<br>
                                    Price: Rs ${(item.price * item.quantity).toLocaleString()}
                                </div>
                            `).join('')}
                            
                            <div class="total">
                                Total: Rs ${order.totalAmount.toLocaleString()}
                            </div>
                        </div>
                        
                        <p>Estimated Delivery: 5-7 business days</p>
                        
                        <a href="http://localhost:5000/orderinfo/ordertracking.html" class="button">Track Your Order</a>
                        
                        <p>If you have any questions, please contact us at support@shirtify.com</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),

    shippingConfirmation: (order, user) => ({
        subject: `Your Order Has Been Shipped - #${order.orderNumber}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #8b5cf6; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>📦 Order Shipped!</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${user.name},</p>
                        <p>Great news! Your order #${order.orderNumber} has been shipped and is on its way to you.</p>
                        
                        <p><strong>Estimated Delivery:</strong> 2-3 business days</p>
                        
                        <a href="http://localhost:5000/orderinfo/ordertracking.html" class="button">Track Your Order</a>
                        
                        <p>Thank you for shopping with Shirtify!</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),

    deliveryConfirmation: (order, user) => ({
        subject: `Order Delivered - #${order.orderNumber}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #10b981; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>✅ Order Delivered!</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${user.name},</p>
                        <p>Your order #${order.orderNumber} has been successfully delivered!</p>
                        
                        <p>We hope you love your purchase. If you have any issues, please don't hesitate to contact us.</p>
                        
                        <a href="http://localhost:5000/feedback-form/feedbackform.html" class="button">Leave Feedback</a>
                        
                        <p>Thank you for choosing Shirtify!</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),

    passwordReset: (user, resetToken) => ({
        subject: 'Password Reset Request - Shirtify',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #ef4444; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .button { display: inline-block; background: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                    .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 10px; margin: 15px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Password Reset Request</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${user.name},</p>
                        <p>We received a request to reset your password. Click the button below to reset it:</p>
                        
                        <a href="http://localhost:5000/forgot/reset-password.html?token=${resetToken}" class="button">Reset Password</a>
                        
                        <div class="warning">
                            <strong>⚠️ Security Notice:</strong><br>
                            This link will expire in 1 hour. If you didn't request this, please ignore this email.
                        </div>
                        
                        <p>For security reasons, never share this link with anyone.</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),

    registrationConfirmation: (user) => ({
        subject: 'Welcome to Shirtify - Registration Confirmed',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #10b981; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Welcome to Shirtify!</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${user.name},</p>
                        <p>Thank you for registering with Shirtify! Your account has been successfully created.</p>
                        
                        <p>You can now:</p>
                        <ul>
                            <li>Design custom t-shirts with our interactive canvas editor</li>
                            <li>Browse our product catalog</li>
                            <li>Try on designs virtually with AI</li>
                            <li>Place orders and track deliveries</li>
                        </ul>
                        
                        <a href="http://localhost:5000/" class="button">Start Shopping</a>
                        
                        <p>If you have any questions, feel free to contact us at support@shirtify.com</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),

    feedbackConfirmation: (feedback) => ({
        subject: 'Thank you for your feedback - Shirtify',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Thank You for Your Feedback</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${feedback.fullName},</p>
                        <p>We've received your feedback and appreciate you taking the time to share your thoughts with us.</p>
                        
                        <p><strong>Feedback Type:</strong> ${feedback.purpose}</p>
                        <p><strong>Subject:</strong> ${feedback.subject}</p>
                        
                        <p>Our team will review your feedback and respond within 24-48 hours if a response is needed.</p>
                        
                        <p>Thank you for helping us improve Shirtify!</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),

    feedbackResponse: (feedback) => ({
        subject: `Re: ${feedback.subject} - Shirtify Support`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
                    .content { background: #f9fafb; padding: 20px; }
                    .response-box { background: white; border-left: 4px solid #3b82f6; padding: 15px; margin: 15px 0; }
                    .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Response to Your Feedback</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${feedback.fullName},</p>
                        <p>Thank you for your feedback regarding: <strong>${feedback.subject}</strong></p>
                        
                        <div class="response-box">
                            <h3>Our Response:</h3>
                            <p>${feedback.adminResponse}</p>
                        </div>
                        
                        <p>If you have any further questions, please don't hesitate to reach out.</p>
                        
                        <p>Best regards,<br>The Shirtify Team</p>
                    </div>
                    <div class="footer">
                        <p>&copy; 2026 Shirtify. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    })
};

// Send email function
const sendEmail = async (to, template) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: '"Shirtify" <shirtify.notifications@gmail.com>',
            to: to,
            subject: template.subject,
            html: template.html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending email:', error);
        return { success: false, error: error.message };
    }
};

// Export functions
module.exports = {
    sendOrderConfirmation: async (order, user) => {
        const template = emailTemplates.orderConfirmation(order, user);
        return await sendEmail(user.email, template);
    },

    sendShippingConfirmation: async (order, user) => {
        const template = emailTemplates.shippingConfirmation(order, user);
        return await sendEmail(user.email, template);
    },

    sendDeliveryConfirmation: async (order, user) => {
        const template = emailTemplates.deliveryConfirmation(order, user);
        return await sendEmail(user.email, template);
    },

    sendPasswordReset: async (user, resetToken) => {
        const template = emailTemplates.passwordReset(user, resetToken);
        return await sendEmail(user.email, template);
    },

    sendRegistrationConfirmation: async (user) => {
        const template = emailTemplates.registrationConfirmation(user);
        return await sendEmail(user.email, template);
    },

    sendFeedbackConfirmation: async (feedback) => {
        const template = emailTemplates.feedbackConfirmation(feedback);
        return await sendEmail(feedback.email, template);
    },

    sendFeedbackResponse: async (feedback) => {
        const template = emailTemplates.feedbackResponse(feedback);
        return await sendEmail(feedback.email, template);
    }
};
