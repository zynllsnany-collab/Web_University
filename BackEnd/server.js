const express = require('express');
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT_DIR = path.join(__dirname, '..');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'university_admission',
  port: Number(process.env.DB_PORT || 3306),
  charset: 'utf8mb4',
  connectTimeout: 60000,
  multipleStatements: false
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(ROOT_DIR));

const query = (sql, params = []) => new Promise((resolve, reject) => {
  db.query(sql, params, (err, results) => {
    if (err) {
      reject(err);
      return;
    }
    resolve(results);
  });
});

const defaultPortalConfig = {
  dollarRate: 850,
  registrationDates: {
    startDate: '2026-08-15',
    endDate: '2026-10-10',
    status: 'active'
  },
  colleges: {
    engineering: { label: 'كلية الهندسة', majors: ['هندسة مدنية', 'هندسة معمارية', 'هندسة كهربائية', 'تقنية معلومات', 'أمن سيبراني'] },
    medicine: { label: 'كلية الطب', majors: ['طب بشري', 'طب أسنان', 'صيدلة'] },
    business: { label: 'كلية العلوم الإدارية', majors: ['إدارة أعمال', 'محاسبة', 'التسويق الرقمي'] }
  },
  about: {
    title: 'عن جامعة السناني',
    intro: 'صرح أكاديمي رائد يسعى لبناء المستقبل بالمعرفة والتقنية، وتأهيل كوادر احترافية وفق أعلى المعايير العالمية.',
    visionTitle: 'رؤيتنا',
    visionText: 'أن نكون ضمن أفضل الجامعات والأكاديميات محلياً وإقليمياً في جودة التعليم والبحث العلمي.',
    missionTitle: 'رسالتنا',
    missionText: 'تقديم برامج أكاديمية متميزة تواكب متطلبات سوق العمل المتجددة عبر بيئة تعليمية محفزة للابتكار.',
    goalTitle: 'أهدافنا',
    goalText: 'تأهيل كوادر متميزة في جميع الكليات، ودعم مشاريع الابتكار والتطوير المباشر.',
    stats: [
      { value: 'المركز 3', text: 'محلياً في جودة التعليم العالي' },
      { value: 'المركز 10', text: 'عربياً ضمن الجامعات الأكثر ابتكاراً' },
      { value: '100%', text: 'اعتماد أكاديمي ورسمي لكافة الكليات' }
    ],
    certificates: [
      { title: 'الاعتماد الأكاديمي الرسمي', desc: 'ترخيص واعتراف رسمي كامل لكافة كليات وبرامج الجامعة من وزارة التعليم العالي.', image: '../picture/cert_accreditation.png' },
      { title: 'المركز الثالث محلياً', desc: 'شهادة التميز والجودة الأكاديمية في مجالات الهندسة وتكنولوجيا المعلومات.', image: '../picture/cert_ranking.png' },
      { title: 'شهادة الجودة العالمية ISO 9001', desc: 'اعتماد نظام إدارة الجودة الأكاديمية والتطبيق الإداري للخدمات الطلابية.', image: '../picture/cert_iso.png' },
      { title: 'درع التميز في الابتكار البرمجي', desc: 'جائزة التميز في تطوير الأنظمة البرمجية والبنية التحتية التكنولوجية.', image: '../picture/trophy_innovation.png' }
    ]
  }
};

const configFilePath = path.join(ROOT_DIR, 'BackEnd', 'portal_config.json');

function sanitizeCertificates(certificates) {
  const safeCertificates = (Array.isArray(certificates) ? certificates : []).filter((certificate) => {
    return !(certificate?.title === 'زين السناني' && certificate?.desc === 'السناني');
  });

  if (!safeCertificates.some((certificate) => certificate.title === 'شهادة الجودة العالمية ISO 9001')) {
    safeCertificates.push({
      title: 'شهادة الجودة العالمية ISO 9001',
      desc: 'اعتماد نظام إدارة الجودة الأكاديمية والتطبيق الإداري للخدمات الطلابية.',
      image: '../picture/cert_iso.png'
    });
  }

  return safeCertificates;
}

function loadPersistedConfig() {
  try {
    const raw = fs.readFileSync(configFilePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return JSON.parse(JSON.stringify(defaultPortalConfig));
    }

    return {
      ...JSON.parse(JSON.stringify(defaultPortalConfig)),
      ...parsed,
      registrationDates: {
        ...defaultPortalConfig.registrationDates,
        ...(parsed.registrationDates || {})
      },
      colleges: parsed.colleges || JSON.parse(JSON.stringify(defaultPortalConfig.colleges)),
      about: {
        ...defaultPortalConfig.about,
        ...(parsed.about || {}),
        stats: Array.isArray(parsed.about?.stats) ? parsed.about.stats : JSON.parse(JSON.stringify(defaultPortalConfig.about.stats)),
        certificates: sanitizeCertificates(parsed.about?.certificates || defaultPortalConfig.about.certificates)
      }
    };
  } catch (error) {
    return JSON.parse(JSON.stringify(defaultPortalConfig));
  }
}

function persistConfig(config) {
  const payload = JSON.stringify(config, null, 2);
  fs.writeFileSync(configFilePath, payload, 'utf8');
}

let portalConfig = loadPersistedConfig();

const normalizeApplication = (row) => ({
  id: row.id,
  name: row.name || row.full_name || '',
  college: row.college || row.college_name || '',
  major: row.major || row.major_name || '',
  grade: Number(row.grade || 0),
  status: row.status || 'pending',
  date: row.date || (row.created_at ? new Date(row.created_at).toISOString().slice(0, 10).replace(/-/g, '/') : '')
});

const applicationSelect = `
  SELECT a.*, c.name AS college_name, m.name AS major_name
  FROM applications a
  LEFT JOIN colleges c ON c.id = a.college_id
  LEFT JOIN majors m ON m.id = a.major_id
`;

const normalizeLookupText = (value) => String(value || '')
  .trim()
  .replace(/\s+/g, ' ')
  .replace(/ال/g, '')
  .replace(/ة/g, 'ه')
  .toLowerCase();

const findNamedRecord = async (table, name, extraSql = '', extraParams = []) => {
  const exact = await query(`SELECT id, name FROM ${table} WHERE name = ? ${extraSql} LIMIT 1`, [String(name).trim(), ...extraParams]);
  if (exact.length) return exact[0];

  const records = await query(`SELECT id, name FROM ${table}${extraSql ? ` WHERE ${extraSql.trim().replace(/^AND\s+/i, '')}` : ''}`, extraParams);
  const normalizedName = normalizeLookupText(name);
  return records.find((record) => normalizeLookupText(record.name) === normalizedName) || null;
};

let reconnectTimer = null;

const connectToDatabase = () => {
  db.connect((err) => {
    if (err) {
      console.error('MySQL connection error:', err.message);
      reconnectTimer = setTimeout(connectToDatabase, 3000);
      return;
    }

    console.log('Connected to MySQL database successfully');
  });
};

db.on('error', (err) => {
  console.error('MySQL runtime error:', err.code, err.message);

  if (reconnectTimer) {
    return;
  }

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectToDatabase();
  }, 3000);
});

connectToDatabase();

app.get('/api/officer/summary', async (req, res) => {
  try {
    const applications = await query(`${applicationSelect} ORDER BY a.id DESC`);
    const total = applications.length;
    const pending = applications.filter((item) => item.status === 'pending').length;
    const accepted = applications.filter((item) => item.status === 'accepted').length;
    const rejected = applications.filter((item) => item.status === 'rejected').length;

    res.json({
      total,
      pending,
      accepted,
      rejected,
      latest: applications.slice(0, 5).map(normalizeApplication)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'فشل في جلب ملخص الطلبات', error: error.message });
  }
});

app.get('/api/officer/applications', async (req, res) => {
  try {
    const { status } = req.query;
    let sql = applicationSelect;
    const params = [];

    if (status && status !== 'all') {
      sql += ' WHERE a.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY a.id DESC';

    const applications = await query(sql, params);
    res.json({ applications: applications.map(normalizeApplication) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'فشل في جلب الطلبات', error: error.message });
  }
});

app.post('/api/officer/login', async (req, res) => {
  const { name, email, code } = req.body;

  try {
    let officers = [];

    if (name && code && email) {
      officers = await query(
        'SELECT * FROM officers WHERE name = ? AND email = ? AND code = ?',
        [String(name).trim(), String(email).trim(), String(code).trim()]
      );
    } else if (name && code) {
      officers = await query(
        'SELECT * FROM officers WHERE name = ? AND code = ?',
        [String(name).trim(), String(code).trim()]
      );
    }

    if (!officers.length) {
      return res.status(401).json({ success: false, message: 'بيانات الموظف غير صحيحة' });
    }

    const officer = officers[0];
    return res.json({
      success: true,
      officer: { id: officer.id, name: officer.name, email: officer.email }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'خطأ في الخادم', error: error.message });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const { name, email, code } = req.body;

  try {
    let admins = [];

    if (name && code && email) {
      admins = await query(
        'SELECT * FROM admins WHERE name = ? AND email = ? AND code = ?',
        [String(name).trim(), String(email).trim(), String(code).trim()]
      );
    } else if (name && code) {
      admins = await query(
        'SELECT * FROM admins WHERE name = ? AND code = ?',
        [String(name).trim(), String(code).trim()]
      );
    }

    if (!admins.length) {
      return res.status(401).json({ success: false, message: 'بيانات المدير غير صحيحة' });
    }

    const admin = admins[0];
    return res.json({
      success: true,
      admin: { id: admin.id, name: admin.name, email: admin.email }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'خطأ في الخادم', error: error.message });
  }
});

app.get('/api/admin/summary', async (req, res) => {
  try {
    const applications = await query(`${applicationSelect} ORDER BY a.id DESC`);
    const officers = await query('SELECT * FROM officers');
    const total = applications.length;
    const pending = applications.filter((item) => item.status === 'pending').length;
    const accepted = applications.filter((item) => item.status === 'accepted').length;
    const rejected = applications.filter((item) => item.status === 'rejected').length;

    res.json({
      total,
      pending,
      accepted,
      rejected,
      officers: officers.length,
      latest: applications.slice(0, 5).map(normalizeApplication)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'فشل في جلب ملخص المدير', error: error.message });
  }
});

app.get('/api/admin/accounts', async (req, res) => {
  try {
    const admins = await query('SELECT * FROM admins ORDER BY id ASC');
    res.json({ admins });
  } catch (error) {
    res.status(500).json({ success: false, message: 'فشل في جلب الحسابات', error: error.message });
  }
});

app.get('/api/admin/officers', async (req, res) => {
  try {
    const officers = await query('SELECT * FROM officers ORDER BY id ASC');
    res.json({ officers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'فشل في جلب الموظفين', error: error.message });
  }
});

app.post('/api/admin/officers', async (req, res) => {
  const { name, email, code } = req.body;

  if (!name || !email || !code) {
    return res.status(400).json({ success: false, message: 'جميع بيانات الموظف مطلوبة' });
  }

  try {
    const existing = await query('SELECT id FROM officers WHERE email = ?', [String(email).trim()]);
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'هذا البريد موجود بالفعل' });
    }

    const result = await query(
      'INSERT INTO officers (name, email, code, status) VALUES (?, ?, ?, ?)',
      [String(name).trim(), String(email).trim(), String(code).trim(), 'active']
    );

    const officer = {
      id: result.insertId,
      name: String(name).trim(),
      email: String(email).trim(),
      code: String(code).trim(),
      status: 'active'
    };

    return res.status(201).json({ success: true, officer });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل في إضافة الموظف', error: error.message });
  }
});

app.patch('/api/admin/officers/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['active', 'inactive'].includes(status)) {
    return res.status(400).json({ success: false, message: 'حالة الموظف غير صالحة' });
  }

  try {
    const result = await query('UPDATE officers SET status = ? WHERE id = ?', [status, id]);

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'الموظف غير موجود' });
    }

    const officers = await query('SELECT * FROM officers WHERE id = ?', [id]);
    return res.json({ success: true, officer: officers[0] });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل في تحديث حالة الموظف', error: error.message });
  }
});

app.delete('/api/admin/officers/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query('DELETE FROM officers WHERE id = ?', [id]);

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'الموظف غير موجود' });
    }

    return res.json({ success: true, deletedId: Number(id) });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل في حذف الموظف', error: error.message });
  }
});

app.post('/api/applications', async (req, res) => {
  const payload = req.body;

  if (!payload || !payload.name || !payload.college || !payload.major) {
    return res.status(400).json({ success: false, message: 'البيانات المطلوبة ناقصة' });
  }

  try {
    const college = await findNamedRecord('colleges', payload.college) || await query(
      'INSERT INTO colleges (name) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
      [String(payload.college).trim()]
    ).then((result) => ({ id: result.insertId, name: String(payload.college).trim() }));
    if (!college) {
      return res.status(400).json({ success: false, message: 'الكلية المحددة غير موجودة في قاعدة البيانات' });
    }

    const major = await findNamedRecord('majors', payload.major, 'AND college_id = ?', [college.id]) || await query(
      'INSERT INTO majors (college_id, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
      [college.id, String(payload.major).trim()]
    ).then((result) => ({ id: result.insertId, name: String(payload.major).trim() }));
    if (!major) {
      return res.status(400).json({ success: false, message: 'التخصص المحدد غير موجود لهذه الكلية' });
    }

    const result = await query(
      'INSERT INTO applications (full_name, college_id, major_id, grade, status) VALUES (?, ?, ?, ?, ?)',
      [String(payload.name).trim(), college.id, major.id, Number(payload.grade || 0), payload.status || 'pending']
    );

    const applications = await query(`${applicationSelect} WHERE a.id = ?`, [result.insertId]);

    return res.status(201).json({
      success: true,
      application: normalizeApplication(applications[0])
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل حفظ الطلب', error: error.message });
  }
});

app.patch('/api/applications/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'حالة الطلب غير صالحة' });
  }

  try {
    const result = await query('UPDATE applications SET status = ? WHERE id = ?', [status, id]);

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    }

    const applications = await query(`${applicationSelect} WHERE a.id = ?`, [id]);
    return res.json({ success: true, application: normalizeApplication(applications[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل في تحديث حالة الطلب', error: error.message });
  }
});

app.get('/api/inquiry', async (req, res) => {
  const rawName = String(req.query.name || '').trim();
  if (!rawName) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال الاسم الكامل' });
  }

  try {
    const applications = await query(`${applicationSelect} ORDER BY a.id DESC`);
    const normalizedQuery = rawName.replace(/\s+/g, ' ').toLowerCase();
    const match = applications.find((item) => {
      const normalizedStored = String(item.full_name || item.name || '').replace(/\s+/g, ' ').toLowerCase();
      return normalizedStored === normalizedQuery || normalizedStored.includes(normalizedQuery) || normalizedQuery.includes(normalizedStored);
    });

    if (!match) {
      return res.status(404).json({ success: false, message: 'لم يتم العثور على اسم الطالب في السجلات' });
    }

    return res.json({ success: true, application: normalizeApplication(match) });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل في الاستعلام', error: error.message });
  }
});

app.get('/api/config', (req, res) => {
  res.json({ success: true, config: JSON.parse(JSON.stringify(portalConfig)) });
});

app.put('/api/config', async (req, res) => {
  const incoming = req.body || {};

  const nextConfig = {
    ...JSON.parse(JSON.stringify(defaultPortalConfig)),
    ...incoming,
    dollarRate: Number(incoming.dollarRate ?? defaultPortalConfig.dollarRate),
    registrationDates: {
      ...defaultPortalConfig.registrationDates,
      ...(incoming.registrationDates || {})
    },
    colleges: incoming.colleges || JSON.parse(JSON.stringify(defaultPortalConfig.colleges)),
    about: {
      ...defaultPortalConfig.about,
      ...(incoming.about || {}),
      stats: Array.isArray(incoming.about?.stats) ? incoming.about.stats : JSON.parse(JSON.stringify(defaultPortalConfig.about.stats)),
      certificates: sanitizeCertificates(incoming.about?.certificates || defaultPortalConfig.about.certificates)
    }
  };

  try {
    for (const college of Object.values(nextConfig.colleges)) {
      const collegeResult = await query(
        'INSERT INTO colleges (name) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
        [String(college.label || college.name || '').trim()]
      );
      for (const major of Array.isArray(college.majors) ? college.majors : []) {
        await query(
          'INSERT INTO majors (college_id, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name)',
          [collegeResult.insertId, String(major).trim()]
        );
      }
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'فشل مزامنة الكليات والتخصصات مع قاعدة البيانات', error: error.message });
  }

  portalConfig = nextConfig;
  persistConfig(portalConfig);
  res.json({ success: true, config: JSON.parse(JSON.stringify(portalConfig)) });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
