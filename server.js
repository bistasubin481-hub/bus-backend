const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to Supabase using Environment Variables
const supabase = createClient(
  process.env.SUPABASE_URL, 
  process.env.SUPABASE_ANON_KEY
);

// API Endpoint 1: Get list of reserved seats
app.get('/api/reserved-seats', async (req, res) => {
  const { data, error } = await supabase
    .from('bookings')
    .select('seats')
    .eq('payment_status', 'COMPLETED');

  if (error) return res.status(500).json({ error: error.message });
  
  const reserved = data.flatMap(item => item.seats);
  res.json({ reservedSeats: reserved });
});

// API Endpoint 2: Save a completed ticket booking
app.post('/api/book-ticket', async (req, res) => {
  const { passenger_name, phone, seats, route_id, transaction_id } = req.body;

  const { data, error } = await supabase
    .from('bookings')
    .insert([{ 
      passenger_name, 
      phone, 
      seats, 
      route_id, 
      transaction_id,
      payment_status: 'COMPLETED' 
    }])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, booking: data[0] });
});

const PORT = process.env.PORT || 5000;
app.get("/", (req, res) => {
    res.send("Bus Backend is running!");
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
