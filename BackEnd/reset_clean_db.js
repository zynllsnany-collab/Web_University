const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'university_admission',
  charset: 'utf8mb4'
});

db.connect((err) => {
  if (err) {
    console.error('DB connect error:', err.message);
    process.exit(1);
  }

  db.query('DELETE FROM applications', (appErr) => {
    if (appErr) {
      console.error('Delete applications error:', appErr.message);
      db.end();
      process.exit(1);
    }

    db.query('DELETE FROM officers', (offErr) => {
      if (offErr) {
        console.error('Delete officers error:', offErr.message);
        db.end();
        process.exit(1);
      }

      const sql = "INSERT INTO admins (id, name, email, code) VALUES (1, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), code = VALUES(code)";
      const params = ['زين السناني', 'admin@university.edu', '2026'];

      db.query(sql, params, (insertErr, result) => {
        if (insertErr) {
          console.error('Insert admin error:', insertErr.message);
          db.end();
          process.exit(1);
        }

        db.query('SELECT id, name, email, code FROM admins', (selectErr, rows) => {
          if (selectErr) {
            console.error('Select admin error:', selectErr.message);
            db.end();
            process.exit(1);
          }

          console.log('ADMIN_ROWS', JSON.stringify(rows, null, 2));
          console.log('OFFICERS_COUNT', 0);
          console.log('APPLICATIONS_COUNT', 0);
          db.end();
        });
      });
    });
  });
});
