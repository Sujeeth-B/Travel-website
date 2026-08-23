const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

const bookingsDatabase = [];
const subscribersDatabase = [];

const wondersData = [
  { id: 1, name: "Taj Mahal", location: "Agra, India", price: 899, rating: 4.9 },
  { id: 2, name: "Great Wall of China", location: "Beijing, China", price: 950, rating: 4.9 },
  { id: 3, name: "Colosseum", location: "Rome, Italy", price: 1100, rating: 4.8 },
  { id: 4, name: "Machu Picchu", location: "Cusco, Peru", price: 1400, rating: 4.95 },
  { id: 5, name: "Chichen Itza", location: "Yucatan, Mexico", price: 850, rating: 4.7 },
  { id: 6, name: "Christ the Redeemer", location: "Rio de Janeiro, Brazil", price: 1050, rating: 4.85 },
  { id: 7, name: "Petra", location: "Ma'an, Jordan", price: 1200, rating: 4.9 }
];

async function sendBookingConfirmationEmail(email, bookingDetails) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return { sent: false, reason: "SMTP credentials not configured" };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const mailOptions = {
    from: '"Wanderlust Flights" <no-reply@wanderlust.com>',
    to: email,
    subject: `✈️ Booking Confirmed: ${bookingDetails.landmark} 7 Wonders Tour`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #0284c7;">Wanderlust Flight Slot Confirmation</h2>
        <p>Thank you for booking your window seat tour with Wanderlust!</p>
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 15px; border-radius: 8px;">
          <p><strong>Ticket ID:</strong> ${bookingDetails.ticketId}</p>
          <p><strong>Flight:</strong> WL-777 First Class</p>
          <p><strong>Seat:</strong> 1A (Window Seat)</p>
          <p><strong>Landmark Tour:</strong> ${bookingDetails.landmark}</p>
          <p><strong>Status:</strong> CONFIRMED ✓</p>
        </div>
        <p>We look forward to welcoming you aboard!</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { sent: true };
  } catch (error) {
    return { sent: false, error: error.message };
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/wonders', (req, res) => {
  res.json({ success: true, data: wondersData });
});

app.post('/api/book-slot', async (req, res) => {
  const { email, landmark } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email address is required.' });
  }

  const ticketId = 'WL-' + Math.floor(100000 + Math.random() * 900000);
  const booking = {
    id: bookingsDatabase.length + 1,
    ticketId,
    email,
    landmark: landmark || 'Taj Mahal, India',
    flightNo: 'WL-777',
    seat: '1A (Window Seat)',
    bookedAt: new Date().toISOString()
  };

  bookingsDatabase.push(booking);

  const emailResult = await sendBookingConfirmationEmail(email, booking);

  res.status(201).json({
    success: true,
    message: 'Flight slot booked successfully.',
    ticket: booking,
    emailResult
  });
});

app.post('/api/subscribe', (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email address is required.' });
  }

  subscribersDatabase.push({ email, subscribedAt: new Date().toISOString() });

  res.status(201).json({
    success: true,
    message: 'Subscription successful. Discount code sent to your email.'
  });
});

app.get('/api/bookings', (req, res) => {
  res.json({ success: true, count: bookingsDatabase.length, data: bookingsDatabase });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

module.exports = app;
