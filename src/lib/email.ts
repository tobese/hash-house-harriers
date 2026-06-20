import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port: Number(port),
    secure: Number(port) === 465,
    auth: { user, pass },
  });
}

const from = process.env.SMTP_FROM ?? "noreply@hashhouseharriers.app";

export async function sendRunNotification({
  email,
  clubName,
  runTitle,
  runNumber,
  date,
  startTime,
  startLocation,
  clubId,
  runId,
}: {
  email: string;
  clubName: string;
  runTitle: string | null;
  runNumber: number;
  date: string;
  startTime: string | null;
  startLocation: string | null;
  clubId: string;
  runId: string;
}) {
  const transporter = getTransporter();
  if (!transporter) return;

  const title = runTitle ?? `Run #${runNumber}`;
  const time = startTime ? ` at ${startTime}` : "";
  const location = startLocation ? `\nLocation: ${startLocation}` : "";

  await transporter.sendMail({
    from,
    to: email,
    subject: `[${clubName}] ${title} — ${date}`,
    text: [
      `Upcoming hash at ${clubName}!`,
      ``,
      `${title}`,
      `Date: ${date}${time}`,
      location,
      ``,
      `View details: https://hashhouseharriers.app/clubs/${clubId}/runs/${runId}`,
    ].join("\n"),
    html: [
      `<h2>${clubName}</h2>`,
      `<h3>${title}</h3>`,
      `<p><strong>Date:</strong> ${date}${time}</p>`,
      location ? `<p><strong>Location:</strong> ${startLocation}</p>` : "",
      `<br/>`,
      `<p><a href="https://hashhouseharriers.app/clubs/${clubId}/runs/${runId}" style="color:#b45309;">View run details →</a></p>`,
    ].join("\n"),
  });
}
