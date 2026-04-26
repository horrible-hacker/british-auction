const pool = require('../utils/db');

const createRFQ = async (req, res) => {
  const {
    name,
    bid_start_at,
    bid_close_at,
    forced_close_at,
    pickup_date,
    trigger_window_minutes,
    extension_duration_minutes,
    extension_trigger_type,
  } = req.body;

  if (new Date(forced_close_at) <= new Date(bid_close_at)) {
    return res.status(400).json({ error: 'Forced close time must be after bid close time' });
  }

  if (new Date(bid_close_at) <= new Date(bid_start_at)) {
    return res.status(400).json({ error: 'Bid close time must be after bid start time' });
  }

  try {
    const reference_id = 'RFQ-' + Date.now();

    const result = await pool.query(
      `INSERT INTO rfqs (
        reference_id, name, created_by,
        bid_start_at, bid_close_at, forced_close_at, pickup_date,
        is_british_auction, trigger_window_minutes,
        extension_duration_minutes, extension_trigger_type, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10,'active')
      RETURNING *`,
      [
        reference_id, name, req.user.id,
        bid_start_at, bid_close_at, forced_close_at, pickup_date,
        trigger_window_minutes, extension_duration_minutes, extension_trigger_type,
      ]
    );

    await pool.query(
      `INSERT INTO activity_log (rfq_id, event_type, description)
       VALUES ($1, 'rfq_created', $2)`,
      [result.rows[0].id, `RFQ ${reference_id} created`]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const listRFQs = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*,
        (SELECT MIN(total_amount) FROM bids WHERE rfq_id = r.id) as lowest_bid
       FROM rfqs r
       ORDER BY r.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const getRFQ = async (req, res) => {
  const { id } = req.params;
  try {
    const rfq = await pool.query('SELECT * FROM rfqs WHERE id = $1', [id]);
    if (rfq.rows.length === 0) return res.status(404).json({ error: 'RFQ not found' });

    const bids = await pool.query(
      `SELECT b.*, u.name as supplier_name
       FROM bids b
       JOIN users u ON b.supplier_id = u.id
       WHERE b.rfq_id = $1
       ORDER BY b.total_amount ASC`,
      [id]
    );

    const extensions = await pool.query(
      'SELECT * FROM auction_extensions WHERE rfq_id = $1 ORDER BY extended_at ASC',
      [id]
    );

    const logs = await pool.query(
      'SELECT * FROM activity_log WHERE rfq_id = $1 ORDER BY created_at ASC',
      [id]
    );

    res.json({
      rfq: rfq.rows[0],
      bids: bids.rows,
      extensions: extensions.rows,
      activity_log: logs.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createRFQ, listRFQs, getRFQ };