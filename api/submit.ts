import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import sgMail from '@sendgrid/mail';

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { userInfo, answers } = req.body;
    
    // basic validation
    if (!userInfo || !answers) {
      return res.status(400).json({ error: 'Missing userInfo or answers' });
    }

    const { name, email, phone } = userInfo;

    // --- LOGIC INTERPRETATION ---
    // Group A: 1, 2, 3, 4 (Leadership Oriented)
    // Group B: 5, 6, 7, 8 (Team-Building Oriented)
    
    let yesCountA = 0;
    let yesCountB = 0;
    let totalYes = 0;

    // Parse answers. Note: Keys come in as strings "1", "2" etc from JSON
    Object.entries(answers).forEach(([key, value]) => {
      const qId = parseInt(key);
      const isYes = value === 'Yes';
      
      if (isYes) {
        totalYes++;
        if (qId >= 1 && qId <= 4) yesCountA++;
        if (qId >= 5 && qId <= 8) yesCountB++;
      }
    });

    let recommendation = "";

    if (totalYes === 0) {
      recommendation = "Not qualified for training";
    } else if (yesCountA >= 3 && yesCountB >= 3) {
      // Balanced high
      recommendation = "Both Leadership & Team-building Training";
    } else if (yesCountA >= 3) {
      // Mostly A
      recommendation = "Leadership Training";
    } else if (yesCountB >= 3) {
      // Mostly B
      recommendation = "Team-building Training";
    } else if (yesCountA === yesCountB && totalYes > 0) {
      // Balanced mix (e.g. 2 and 2)
      recommendation = "Both Leadership & Team-building Training";
    } else if (yesCountA > yesCountB) {
      recommendation = "Leadership Training";
    } else {
      recommendation = "Team-building Training";
    }

    // --- DB STORAGE ---
    // Using quotes/exact casing because the table name has a space
    if (supabaseUrl && supabaseKey) {
      const { error: dbError } = await supabase
        .from('Candidate Assessment')
        .insert([
          { 
            name, 
            email, 
            phone, 
            answers, 
            result: recommendation,
            created_at: new Date().toISOString()
          }
        ]);

      if (dbError) {
        console.error('Supabase Error:', dbError);
        // We continue even if DB fails to ensure user gets feedback
      }
    } else {
      console.warn('Skipping Database insert: Missing Supabase Env Vars');
    }

    // --- EMAIL SENDING ---
    const sendgridKey = process.env.SENDGRID_API_KEY;
    const fromEmail = process.env.SENDGRID_FROM_EMAIL;
    let emailDebug = { attempted: false, success: false, error: null as any };

    if (sendgridKey && fromEmail) {
      emailDebug.attempted = true;
      sgMail.setApiKey(sendgridKey);

      const msg = {
        to: email,
        cc: 'gejan@migi-te.com',
        from: fromEmail,
        subject: `You need ${recommendation}`,
        text: `Dear ${name},

You need ${recommendation}, please contact us at test@gmail.com

Thank you`,
        html: `<p>Dear ${name},</p>
              <p>You need <strong>${recommendation}</strong>, please contact us at <a href="mailto:test@gmail.com">test@gmail.com</a></p>
              <p>Thank you</p>`,
      };

      try {
        // Create a timeout promise that rejects after 8 seconds (Vercel hobby limit is 10s)
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Email sending timed out (8s limit)')), 8000);
        });

        // Race the email sending against the timeout
        await Promise.race([
          sgMail.send(msg),
          timeoutPromise
        ]);
        
        emailDebug.success = true;

      } catch (emailError: any) {
        // Log error but DO NOT fail the request. User needs to see the result.
        console.error('SendGrid Error or Timeout:', emailError);
        
        // Capture detailed error for debugging via API response
        if (emailError.response) {
          console.error('SendGrid Response Body:', emailError.response.body);
          emailDebug.error = emailError.response.body;
        } else {
          emailDebug.error = emailError.message;
        }
      }
    } else {
      console.warn('Skipping Email: Missing SendGrid Env Vars');
      emailDebug.error = "Missing SendGrid Env Vars";
    }

    return res.status(200).json({ success: true, recommendation, emailDebug });

  } catch (error: any) {
    console.error('Server Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}