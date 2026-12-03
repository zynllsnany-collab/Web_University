/*
document.addEventListener('DOMContentLoaded', () => {
  const pageName = window.location.pathname.split('/').pop();

  const statusMap = {
    'all_requests.html': 'all',
    'new_requests.html': 'pending',
    'accepted.html': 'accepted',
    'rejected.html': 'rejected'
  };

  if (pageName === 'officer_main.html') {
    loadSummary();
    return;
  }

  const requestedStatus = statusMap[pageName] || 'all';
  loadApplications(requestedStatus);
});

async function loadSummary() {
  try {
    const summary = await fetchJson('/api/officer/summary');

    const total = document.getElementById('stat-total');
    const pending = document.getElementById('stat-new');
    const accepted = document.getElementById('stat-accepted');
    const rejected = document.getElementById('stat-rejected');

    if (total) total.textContent = summary.total;
    if (pending) pending.textContent = summary.pending;
    if (accepted) accepted.textContent = summary.accepted;
    if (rejected) rejected.textContent = summary.rejected;

    const latestTable = document.querySelector('#latest-requests tbody');
    if (latestTable) {
      latestTable.innerHTML = (summary.latest || []).map((item) => `
        <tr>
          <td>#${item.id}</td>
          <td>${item.name}</td>
          <td>${item.major}</td>
          <td>${item.grade}%</td>
          <td>${item.date}</td>
          <td><span class="status-badge ${statusClass(item.status)}">${statusLabel(item.status)}</span></td>
        </tr>
      `).join('');
    }
  } catch (error) {
    console.error('Summary load error:', error);
  }
}

async function loadApplications(status) {
  try {
    const response = await fetchJson(`/api/officer/applications?status=${status}`);
    const tbody = document.querySelector('tbody');
    if (!tbody) return;

    if (!response.applications.length) {
      tbody.innerHTML = '<tr><td colspan="7">لا توجد طلبات في هذا القسم</td></tr>';
      return;
    }

    const rows = response.applications.map((item) => {
      const actionButtons = `
        <button class="btn-action accept" data-action="accept" data-id="${item.id}">قبول</button>
        <button class="btn-action reject" data-action="reject" data-id="${item.id}">رفض</button>
        <button class="btn-action view" data-action="view" data-id="${item.id}">عرض</button>
      `;

      return `
        <tr>
          <td>#${item.id}</td>
          <td>${item.name}</td>
          <td>${item.major}</td>
          <td>${item.grade}%</td>
          <td>${item.date}</td>
          <td><span class="status-badge ${statusClass(item.status)}">${statusLabel(item.status)}</span></td>
          <td class="actions">${actionButtons}</td>
        </tr>
      `;
    }).join('');

    tbody.innerHTML = rows;
  } catch (error) {
    console.error('Applications load error:', error);
  }
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch data');
  }
  return response.json();
}

function statusLabel(status) {
  if (status === 'accepted') return 'مقبول';
  if (status === 'rejected') return 'مرفوض';
  return 'قيد المراجعة';
}

function statusClass(status) {
  if (status === 'accepted') return 'accepted';
  if (status === 'rejected') return 'rejected';
  return 'new';
}

document.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;

  const action = target.dataset.action;
  const id = target.dataset.id;
  if (!id) return;

  if (action === 'view') {
    try {
      const response = await fetch(`/api/officer/applications?status=all`);
      const result = await response.json();
      const applicant = (result.applications || []).find((item) => String(item.id) === String(id));
      if (!applicant) {
        alert('الطلب غير موجود');
        return;
      }
      alert(`اسم الطالب: ${applicant.name}\nالكلية: ${applicant.college}\nالتخصص: ${applicant.major}\nالحالة: ${statusLabel(applicant.status)}`);
    } catch (error) {
      alert('تعذر عرض تفاصيل الطلب');
    }
    return;
  }

  const status = action === 'accept' ? 'accepted' : 'rejected';
  const response = await fetch(`/api/applications/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });

  const result = await response.json();
  if (result.success) {
    alert(action === 'accept' ? 'تم قبول الطلب بنجاح' : 'تم رفض الطلب بنجاح');
    window.location.reload();
  } else {
    alert(result.message || 'حدث خطأ أثناء تحديث الحالة');
  }
});

document.addEventListener('click', (event) => {
  const exportBtn = event.target.closest('.btn-export, .btn-exports');
  if (!exportBtn) return;

  const rows = [...document.querySelectorAll('tbody tr')].map((row) => {
    return [...row.children].slice(0, 5).map((cell) => cell.textContent.trim()).join(',');
  }).filter(Boolean);

  if (!rows.length) {
    alert('لا توجد بيانات لتصديرها');
    return;
  }

  const csv = ['رقم الطلب,اسم الطالب,التخصص المطلوب,المعدل,تاريخ التقديم', ...rows].join('\n');
  const link = document.createElement('a');
  link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  link.download = 'students_report.csv';
  link.click();
});

const reportButton = document.querySelector('.btn-generate');
if (reportButton) {
  reportButton.addEventListener('click', async () => {
    const card = document.querySelector('.report-generator-card');
    if (!card) return;

    const response = await fetch('/api/officer/applications?status=all');
    const result = await response.json();
    const data = result.applications || [];

    let reportBox = document.getElementById('report-output-box');
    if (!reportBox) {
      reportBox = document.createElement('div');
      reportBox.id = 'report-output-box';
      reportBox.style.marginTop = '20px';
      reportBox.style.padding = '16px';
      reportBox.style.background = '#f6f7fb';
      reportBox.style.borderRadius = '12px';
      card.appendChild(reportBox);
    }

    reportBox.innerHTML = `
      <h4>نتيجة التقرير</h4>
      <p>إجمالي السجلات: ${data.length}</p>
      <ol>
        ${data.slice(0, 5).map((item) => `<li>${item.name} - ${item.status} - ${item.college}</li>`).join('')}
      </ol>
    `;
  });
}
*/