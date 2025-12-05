// Database configuration and connection setup
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Database configuration from environment variables
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'crm_system'
};

// Create database connection pool for better performance
const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Function to initialize database and create tables
async function initializeDatabase() {
  let connection;
  
  try {
    // First, connect without specifying database to create it if it doesn't exist
    const tempConfig = { ...dbConfig };
    delete tempConfig.database;
    
    connection = await mysql.createConnection(tempConfig);
    
    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    console.log(`✅ Database '${dbConfig.database}' is ready`);
    
    // Switch to the CRM database
    await connection.query(`USE \`${dbConfig.database}\``);
    
    // Create clients table if it doesn't exist
    const createClientsTable = `
      CREATE TABLE IF NOT EXISTS clients (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        company VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    await connection.query(createClientsTable);
    console.log('✅ Clients table is ready');
    
    // Create sales stages table
    const createSalesStagesTable = `
      CREATE TABLE IF NOT EXISTS sales_stages (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(50) NOT NULL,
        description TEXT,
        order_index INT DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    await connection.query(createSalesStagesTable);
    console.log('✅ Sales stages table is ready');
    
    // Create opportunities table
    const createOpportunitiesTable = `
      CREATE TABLE IF NOT EXISTS opportunities (
        id INT PRIMARY KEY AUTO_INCREMENT,
        client_id INT NOT NULL,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        value DECIMAL(15,2) DEFAULT 0.00,
        stage_id INT NOT NULL,
        probability INT DEFAULT 0,
        expected_close_date DATE,
        actual_close_date DATE,
        status ENUM('open', 'won', 'lost', 'cancelled') DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
        FOREIGN KEY (stage_id) REFERENCES sales_stages(id)
      )
    `;
    
    await connection.query(createOpportunitiesTable);
    console.log('✅ Opportunities table is ready');
    
    // Create activities table
    const createActivitiesTable = `
      CREATE TABLE IF NOT EXISTS activities (
        id INT PRIMARY KEY AUTO_INCREMENT,
        opportunity_id INT,
        client_id INT,
        type ENUM('call', 'email', 'meeting', 'note', 'task') NOT NULL,
        subject VARCHAR(200) NOT NULL,
        description TEXT,
        activity_date DATETIME NOT NULL,
        duration_minutes INT DEFAULT 0,
        outcome TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
      )
    `;
    
    await connection.query(createActivitiesTable);
    console.log('✅ Activities table is ready');
    
    // Create users table for authentication
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'sales_rep', 'manager') DEFAULT 'sales_rep',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;
    
    await connection.query(createUsersTable);
    console.log('✅ Users table is ready');
    
    // Hash password for default users (password: admin123)
    const defaultPassword = 'admin123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(defaultPassword, saltRounds);
    
    // Check if default users exist and create/update them (using email only, no hardcoded IDs)
    const defaultUsers = [
      { name: 'Admin User', email: 'admin@crm.com', role: 'admin' },
      { name: 'Sales Rep', email: 'sales@crm.com', role: 'sales_rep' }
    ];
    
    for (const user of defaultUsers) {
      // Check if user exists by email only
      const [existingUsers] = await connection.query(
        'SELECT id FROM users WHERE email = ?',
        [user.email]
      );
      
      if (existingUsers.length > 0) {
        // Update existing user (password will be reset to default)
        await connection.query(
          'UPDATE users SET name = ?, password = ?, role = ? WHERE email = ?',
          [user.name, hashedPassword, user.role, user.email]
        );
      } else {
        // Insert new user (let database auto-assign ID)
        await connection.query(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, hashedPassword, user.role]
        );
      }
    }
    
    console.log('✅ Default users inserted/updated');
    console.log('   📧 Admin: admin@crm.com / admin123');
    console.log('   📧 Sales: sales@crm.com / admin123');
    
    // Insert default sales stages
    const insertDefaultStages = `
      INSERT IGNORE INTO sales_stages (id, name, description, order_index) VALUES
      (1, 'Lead', 'Initial contact or inquiry', 1),
      (2, 'Qualified', 'Lead has been qualified as potential customer', 2),
      (3, 'Proposal', 'Proposal or quote has been sent', 3),
      (4, 'Negotiation', 'Price and terms are being negotiated', 4),
      (5, 'Closed Won', 'Deal has been successfully closed', 5),
      (6, 'Closed Lost', 'Deal was lost to competitor or cancelled', 6)
    `;
    
    await connection.query(insertDefaultStages);
    console.log('✅ Default sales stages inserted');
    
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

module.exports = {
  pool,
  initializeDatabase,
  testConnection
};
