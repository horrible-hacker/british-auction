const pool = require('../utils/db');
const { checkAndExtend } = require('../services/auctionExtensionService');

const submitBid = async (req, res) => {
  const { rfq_id, carrier_name, freight_charges, origin_charges, destination_charges, transit_time_days, quote_validity_date } = req.body;

  try {
    // Check RFQ exists and is active
    const rfqResult = await pool.query('SELECT * FROM rfqs WHERE id = $1', [rfq_id]);
    if (rfqResult.rows.length === 0) return res.status(404).json({ error: 'RFQ not found' });

    const rfq = rfqResult.rows[0];
    const now = new Date();

    if (rfq.status !== 'active') {
      return res.status(400).json({ error: 'Auction is not active' });
    }

    if (now < new Date(rfq.bid_start_at)) {
      return res.status(400).json({ error: 'Auction has not started yet' });
    }

    if (now > new Date(rfq.bid_close_at)) {
      return res.status(400).json({ error: 'Auction has closed' });
    }

    // Insert bid (without rank first)
    const bidResult = await pool.query(
      `INSERT INTO bids 
        (rfq_id, supplier_id, carrier_name, freight_charges, origin_charges, destination_charges, transit_time_days, quote_validity_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [rfq_id, req.user.id, carrier_name, freight_charges, origin_charges, destination_charges, transit_time_days, quote_validity_date]
    );

    const newBid = bidResult.rows[0];

    // Recalculate ranks for all bids in this RFQ
    await pool.query(
      `UPDATE bids SET rank = sub.rank
       FROM (
         SELECT id, RANK() OVER (ORDER BY total_amount ASC) as rank
         FROM bids WHERE rfq_id = $1
       ) sub
       WHERE bids.id = sub.id`,
      [rfq_id]
    );

    // Fetch updated rank for this bid
    const updatedBid = await pool.query('SELECT * FROM bids WHERE id = $1', [newBid.id]);

    // Log bid submission
    await pool.query(
      `INSERT INTO activity_log (rfq_id, event_type, description, metadata)
       VALUES ($1, 'bid_submitted', $2, $3)`,
      [
        rfq_id,
        `Supplier submitted a bid of ${updatedBid.rows[0].total_amount}`,
        JSON.stringify({ bid_id: newBid.id, total_amount: updatedBid.rows[0].total_amount }),
      ]
    );

    // Check if auction should be extended
    await checkAndExtend(rfq_id, newBid.id);

    res.status(201).json(updatedBid.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const listBids = async (req, res) => {
  const { rfq_id } = req.params;
  try {
    const result = await pool.query(
      `SELECT b.*, u.name as supplier_name
       FROM bids b
       JOIN users u ON b.supplier_id = u.id
       WHERE b.rfq_id = $1
       ORDER BY b.total_amount ASC`,
      [rfq_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { submitBid, listBids };