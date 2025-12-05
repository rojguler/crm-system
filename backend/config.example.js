// Example configuration file for database setup
// Copy this file to config.js and update with your database credentials

module.exports = {
  database: {
    host: 'localhost',
    user: 'root',
    password: '', // Add your MySQL password here
    database: 'crm_system'
  },
  server: {
    port: 5000,
    environment: 'development'
  }
};
