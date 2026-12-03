
const defaultCollegeConfig = {
  dollarRate: 850,
  colleges: {
    engineering: { label: 'كلية الهندسة', majors: ['هندسة مدنية', 'هندسة معمارية', 'هندسة كهربائية', 'تقنية معلومات', 'أمن سيبراني'] },
    medicine: { label: 'كلية الطب', majors: ['طب بشري', 'طب أسنان', 'صيدلة'] },
    business: { label: 'كلية العلوم الإدارية', majors: ['إدارة أعمال', 'محاسبة', 'التسويق الرقمي'] }
  }
};

function buildCollegeCard(key, college) {
  const majors = (college.majors || []).map((major) => `
    <div class="major-branch">
      <div class="major-card">${major}</div>
      <div class="details-list">
        <div class="detail-item">عدد السنوات: ${major.includes('هندسة') ? 4 : 4}</div>
        <div class="detail-item">سعر السنة: ${Math.round((defaultCollegeConfig.dollarRate * (major.includes('طب') ? 3 : major.includes('هندسة') ? 2 : 1))) / 1}$</div>
        <div class="detail-item">الأقساط: 4</div>
      </div>
    </div>
  `).join('');

  return `
    <div class="college-tree">
      <div class="college-title">${college.label || key}</div>
      <div class="majors-wrapper">${majors}</div>
    </div>
  `;
}

async function loadCollegeConfig() {
  try {
    const response = await fetch('/api/config');
    if (!response.ok) throw new Error('Failed');
    const result = await response.json();
    const config = result.config || defaultCollegeConfig;
    const rate = config.dollarRate || 850;
    document.getElementById('dollarRateText').textContent = `سعر صرف الدولار لجميع التخصصات :${rate}`;
    const content = document.getElementById('collegeContent');
    content.innerHTML = Object.entries(config.colleges || {}).map(([key, college]) => buildCollegeCard(key, college)).join('');
    localStorage.setItem('universityAdmissionConfig', JSON.stringify(config));
  } catch (error) {
    const saved = JSON.parse(localStorage.getItem('universityAdmissionConfig') || JSON.stringify(defaultCollegeConfig));
    document.getElementById('dollarRateText').textContent = `سعر صرف الدولار لجميع التخصصات :${saved.dollarRate || 850}`;
    const content = document.getElementById('collegeContent');
    content.innerHTML = Object.entries(saved.colleges || {}).map(([key, college]) => buildCollegeCard(key, college)).join('');
  }
}

loadCollegeConfig();
setInterval(loadCollegeConfig, 15000);

