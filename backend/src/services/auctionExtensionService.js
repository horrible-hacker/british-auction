const pool = require('../utils/db');

async function checkAndExtend(rfqId, newBidId) {
  const rfqResult = await pool.query('SELECT * FROM rfqs WHERE id = $1', [rfqId]);
  const rfq = rfqResult.rows[0];

  if (rfq.status !== 'active') return;

  const now = new Date();
  const bidCloseAt = new Date(rfq.bid_close_at);
  const forcedCloseAt = new Date(rfq.forced_close_at);
  const triggerWindowMs = rfq.trigger_window_minutes * 60 * 1000;
  const windowStart = new Date(bidCloseAt.getTime() - triggerWindowMs);

  // Check if we are inside the trigger window
  if (now < windowStart || now > bidCloseAt) return;

  let shouldExtend = false;
  let triggerType = rfq.extension_trigger_type;

  if (triggerType === 'bid_received') {
    shouldExtend = true;
  } else if (triggerType === 'any_rank_change') {
    // Check if any rank changed by comparing last 2 bids
    const bids = await pool.query(
      `SELECT * FROM bids WHERE rfq_id = $1 ORDER BY submitted_at DESC LIMIT 2`,
      [rfqId]
    );
    if (bids.rows.length >= 2) {
      shouldExtend = bids.rows[0].rank !== bids.rows[1].rank;
    } else {
      shouldExtend = true;
    }
  } else if (triggerType === 'l1_rank_change') {
    // Check if the new bid is rank 1
    const newBid = await pool.query('SELECT rank FROM bids WHERE id = $1', [newBidId]);
    shouldExtend = newBid.rows[0]?.rank === 1;
  }

  if (!shouldExtend) return;

  // Calculate new close time
  const extensionMs = rfq.extension_duration_minutes * 60 * 1000;
  let newCloseAt = new Date(bidCloseAt.getTime() + extensionMs);

  // Never exceed forced close time
  if (newCloseAt > forcedCloseAt) {
    newCloseAt = forcedCloseAt;
  }

  // No point extending if already at forced close
  if (newCloseAt <= bidCloseAt) return;

  // Update bid_close_at
  await pool.query(
    'UPDATE rfqs SET bid_close_at = $1, updated_at = NOW() WHERE id = $2',
    [newCloseAt, rfqId]
  );

  // Log the extension
  await pool.query(
    `INSERT INTO auction_extensions 
      (rfq_id, previous_close_at, new_close_at, trigger_type, triggered_by_bid_id)
     VALUES ($1, $2, $3, $4, $5)`,
    [rfqId, bidCloseAt, newCloseAt, triggerType, newBidId]
  );

  await pool.query(
    `INSERT INTO activity_log (rfq_id, event_type, description, metadata)
     VALUES ($1, 'auction_extended', $2, $3)`,
    [
      rfqId,
      `Auction extended from ${bidCloseAt.toISOString()} to ${newCloseAt.toISOString()}`,
      JSON.stringify({ previous_close_at: bidCloseAt, new_close_at: newCloseAt, trigger_type: triggerType }),
    ]
  );
}

module.exports = { checkAndExtend };