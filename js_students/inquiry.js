function normalizeName(name) {
    return (name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function getStatusLabel(status) {
    if (status === 'accepted') return 'مقبول';
    if (status === 'rejected') return 'مرفوض';
    return 'قيد المراجعة';
}

function getStatusClass(status) {
    if (status === 'accepted') return 'status-badge accepted';
    if (status === 'rejected') return 'status-badge rejected';
    return 'status-badge pending';
}

function renderResult(application) {
    const box = document.getElementById('resultBox');
    if (!box) return;

    const statusLabel = getStatusLabel(application.status);
    const statusClass = getStatusClass(application.status);

    box.innerHTML = `
        <div class="student-card">
            <div class="card-header">
                <h2>نتيجة الاستعلام</h2>
                <span class="${statusClass}">${statusLabel}</span>
            </div>
            <div class="info-grid">
                <div class="info-item">
                    <div class="info-label">الاسم الكامل</div>
                    <div class="info-value">${application.name}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">الكلية</div>
                    <div class="info-value">${application.college}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">التخصص المطلوب</div>
                    <div class="info-value">${application.major}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">المعدل</div>
                    <div class="info-value">${application.grade}%</div>
                </div>
                <div class="info-item">
                    <div class="info-label">تاريخ التقديم</div>
                    <div class="info-value">${application.date}</div>
                </div>
            </div>
        </div>
    `;
}

function renderNotFound(message = 'لم يتم العثور على اسم الطالب في السجلات. يرجى التأكد من الاسم المدخل أو تقديم طلب جديد.') {
    const box = document.getElementById('resultBox');
    if (!box) return;

    box.innerHTML = `
        <div class="student-card no-result">
            <h2>لا توجد بيانات</h2>
            <p>${message}</p>
        </div>
    `;
}

async function searchApplication(event) {
    event.preventDefault();

    const input = document.getElementById('studentNameSearch');
    const nameToSearch = (input.value || '').trim();

    if (!nameToSearch) {
        renderNotFound('يرجى إدخال الاسم الكامل للبحث.');
        return;
    }

    try {
        const response = await fetch(`/api/inquiry?name=${encodeURIComponent(nameToSearch)}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'لم يتم العثور على الطالب');
        }

        renderResult(result.application);
    } catch (error) {
        renderNotFound(error.message || 'لم يتم العثور على اسم الطالب في السجلات.');
    }
}

const searchForm = document.getElementById('searchForm');
if (searchForm) {
    searchForm.addEventListener('submit', searchApplication);
}
