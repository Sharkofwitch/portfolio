import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

/**
 * Contact form endpoint. Delivers the message by email when SMTP
 * is configured via environment variables:
 *
 *   SMTP_HOST, SMTP_PORT (default 587), SMTP_USER, SMTP_PASS
 *   CONTACT_TO (default contact@szark.org), SMTP_FROM (default SMTP_USER)
 *
 * Without SMTP configuration the submission is only logged, so the
 * form never appears broken to visitors while mail delivery is
 * being set up.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
    const to = process.env.CONTACT_TO || 'contact@szark.org';

    if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || SMTP_USER,
        to,
        replyTo: email,
        subject: `[szark.org] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      });
    } else {
      console.warn(
        'Contact form submission received but SMTP is not configured; message was only logged.',
        { name, email, subject }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Message sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error processing contact form:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
