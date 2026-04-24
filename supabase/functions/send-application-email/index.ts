// @ts-nocheck
import nodemailer from "npm:nodemailer@6.9.16";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

Deno.serve(async (req: Request) => {
  console.log("Request received:", req.method, req.url);
  
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      applicantName,
      applicantEmail,
      jobTitle,
      company,
      phone,
      paymentMethod,
      hasBankAccount,
      bankName,
    } = body;

    if (!applicantEmail || !applicantName || !jobTitle) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailPass = Deno.env.get("GMAIL_APP_PASSWORD");

    if (!gmailUser || !gmailPass) {
      return new Response(
        JSON.stringify({ error: "Email credentials not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailPass },
    });

    await transporter.sendMail({
      from: `"Job Portal" <${gmailUser}>`,
      to: applicantEmail,
      subject: `Application Received – ${jobTitle}`,
      html: `<p>Dear ${applicantName},</p>

<p>Thank you for applying for the position of ${jobTitle} at ${company}.</p>

<p>We have received your application and our team is currently reviewing your qualifications. If your experience matches our requirements, we will contact you for the next steps.</p>

<p>We appreciate your interest in joining our team.</p>

<p>Best regards,<br>${company} Recruitment Team</p>`,
    });

    await transporter.sendMail({
      from: `"Job Portal" <${gmailUser}>`,
      to: gmailUser,
      subject: `New Application – ${jobTitle} from ${applicantName}`,
      html: `<p><strong>From:</strong> ${applicantName}</p><p><strong>Email:</strong> ${applicantEmail}</p><p><strong>Position:</strong> ${jobTitle}</p>`,
    });

    return new Response(
      JSON.stringify({ success: true, message: "Emails sent" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Email send error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});