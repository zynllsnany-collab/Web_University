const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'university_admission',
  charset: 'utf8mb4'
});

const updates = [
  ["UPDATE admins SET name = 'زين السناني' WHERE email = 'admin@university.edu'"],
  ["UPDATE officers SET name = 'أحمد علي' WHERE email = 'ahmed@university.edu'"],
  ["UPDATE officers SET name = 'سارة محمد' WHERE email = 'sara@university.edu'"],
  ["UPDATE officers SET name = 'خالد ياسين' WHERE email = 'khalid@university.edu'"]
];

db.connect((err) => {
  if (err) {
    console.error('DB connect error:', err.message);
    process.exit(1);
  }

  const runNext = (index) => {
    if (index >= updates.length) {
      db.query('SELECT id, name, email, code FROM admins UNION ALL SELECT id, name, email, code FROM officers ORDER BY email', (queryErr, rows) => {
        if (queryErr) {
          console.error('Query error:', queryErr.message);
          db.end();
          process.exit(1);
        }
        console.log(JSON.stringify(rows, null, 2));
        db.end();
      });
      return;
    }

    db.query(updates[index][0], (queryErr) => {
      if (queryErr) {
        console.error('Update error:', queryErr.message);
        db.end();
        process.exit(1);
      }
      runNext(index + 1);
    });
  };

  runNext(0);
});
