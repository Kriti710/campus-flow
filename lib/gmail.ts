import { google } from "googleapis";
import type { Booking, Room } from "@/lib/types";

const HOUR_LABEL = (h: number) => {
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:00 ${period}`;
};

function isGmailConfigured() {
  return Boolean(
    process.env.GOOGLE_OAUTH_CLIENT_ID &&
      process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
      process.env.GMAIL_REFRESH_TOKEN &&
      process.env.GMAIL_SENDER_EMAIL,
  );
}

function buildMessage(to: string, subject: string, html: string, from: string) {
  const lines = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "Content-Type: text/html; charset=utf-8",
    "MIME-Version: 1.0",
    "",
    html,
  ];
  return Buffer.from(lines.join("\r\n"))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function sendMail(to: string, subject: string, html: string) {
  if (!isGmailConfigured()) {
    console.info("[gmail] not configured, skipping email:", subject);
    return { skipped: true };
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  );
  oauth2Client.setCredentials({ refresh_token: process.env.GMAIL_REFRESH_TOKEN });

  const gmail = google.gmail({ version: "v1", auth: oauth2Client });
  const raw = buildMessage(
    to,
    subject,
    html,
    process.env.GMAIL_SENDER_EMAIL!,
  );

  await gmail.users.messages.send({ userId: "me", requestBody: { raw } });
  return { skipped: false };
}

export async function sendBookingConfirmationEmail(
  toEmail: string,
  booking: Pick<Booking, "booking_date" | "start_hour" | "end_hour">,
  room: Pick<Room, "name" | "building">,
) {
  const dateLabel = new Date(`${booking.booking_date}T00:00:00`).toLocaleDateString(
    "en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" },
  );
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px;">
      <h2 style="color:#002045;">Booking Confirmed</h2>
      <p>Your room reservation is confirmed.</p>
      <table style="width:100%; border-collapse: collapse;">
        <tr><td style="padding:6px 0; color:#43474e;">Room</td><td style="padding:6px 0;">${room.name}${room.building ? ` (${room.building})` : ""}</td></tr>
        <tr><td style="padding:6px 0; color:#43474e;">Date</td><td style="padding:6px 0;">${dateLabel}</td></tr>
        <tr><td style="padding:6px 0; color:#43474e;">Time</td><td style="padding:6px 0;">${HOUR_LABEL(booking.start_hour)} - ${HOUR_LABEL(booking.end_hour)}</td></tr>
      </table>
      <p style="color:#43474e; font-size:13px;">CampusFlow &mdash; Modern Law College Room Booking</p>
    </div>`;

  return sendMail(toEmail, `Booking confirmed: ${room.name}`, html);
}

export async function sendBookingCancellationEmail(
  toEmail: string,
  booking: Pick<Booking, "booking_date" | "start_hour" | "end_hour">,
  room: Pick<Room, "name">,
) {
  const dateLabel = new Date(`${booking.booking_date}T00:00:00`).toLocaleDateString(
    "en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" },
  );
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px;">
      <h2 style="color:#ba1a1a;">Booking Cancelled</h2>
      <p>Your reservation for <strong>${room.name}</strong> on ${dateLabel} at ${HOUR_LABEL(booking.start_hour)} has been cancelled.</p>
      <p style="color:#43474e; font-size:13px;">CampusFlow &mdash; Modern Law College Room Booking</p>
    </div>`;
  return sendMail(toEmail, `Booking cancelled: ${room.name}`, html);
}
