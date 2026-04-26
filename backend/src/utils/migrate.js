const pool = require('./db');

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) CHECK (role IN ('buyer', 'supplier')) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS rfqs (
      id SERIAL PRIMARY KEY,
      reference_id VARCHAR(100) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      created_by INTEGER REFERENCES users(id),
      bid_start_at TIMESTAMP NOT NULL,
      bid_close_at TIMESTAMP NOT NULL,
      forced_close_at TIMESTAMP NOT NULL,
      pickup_date DATE,
      is_british_auction BOOLEAN DEFAULT true,
      trigger_window_minutes INTEGER,
      extension_duration_minutes INTEGER,
      extension_trigger_type VARCHAR(50) CHECK (
        extension_trigger_type IN ('bid_received', 'any_rank_change', 'l1_rank_change')
      ),
      status VARCHAR(20) DEFAULT 'draft' CHECK (
        status IN ('draft', 'active', 'closed', 'force_closed')
      ),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS bids (
      id SERIAL PRIMARY KEY,
      rfq_id INTEGER REFERENCES rfqs(id),
      supplier_id INTEGER REFERENCES users(id),
      carrier_name VARCHAR(255),
      freight_charges NUMERIC(12,2),
      origin_charges NUMERIC(12,2),
      destination_charges NUMERIC(12,2),
      total_amount NUMERIC(12,2) GENERATED ALWAYS AS 
        (freight_charges + origin_charges + destination_charges) STORED,
      transit_time_days INTEGER,
      quote_validity_date DATE,
      rank INTEGER,
      submitted_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS auction_extensions (
      id SERIAL PRIMARY KEY,
      rfq_id INTEGER REFERENCES rfqs(id),
      previous_close_at TIMESTAMP NOT NULL,
      new_close_at TIMESTAMP NOT NULL,
      trigger_type VARCHAR(50),
      triggered_by_bid_id INTEGER REFERENCES bids(id),
      extended_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id SERIAL PRIMARY KEY,
      rfq_id INTEGER REFERENCES rfqs(id),
      event_type VARCHAR(50),
      description TEXT,
      metadata JSONB,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  console.log('Migration complete');
  process.exit();
}

migrate().catch(console.error);