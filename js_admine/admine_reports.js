
        const adminNameLabelReports = document.querySelector('.user-name');
        const savedAdminNameReports = sessionStorage.getItem('adminName');
        if (savedAdminNameReports) {
            adminNameLabelReports.textContent = `مرحباً، ${savedAdminNameReports}`;
        }

        const reportForm = document.getElementById('reportFilterForm');
        const reportTableBody = document.getElementById('reportTableBody');
        const reportSummaryText = document.getElementById('reportSummaryText');
        const printReportBtn = document.getElementById('printReportBtn');
        const collegeSelect = document.getElementById('college-select');
        const majorSelect = document.getElementById('major-select');
        let reportApplications = [];

        function parseDate(dateString) {
            if (!dateString) return new Date(0);
            const value = String(dateString).replace(/\//g, '-');
            const date = new Date(value);
            return Number.isNaN(date.getTime()) ? new Date(0) : date;
        }

        function statusText(status) {
            if (status === 'accepted') return 'مقبول';
            if (status === 'rejected') return 'مرفوض';
            return 'قيد المراجعة';
        }

        function getStatusClass(status) {
            if (status === 'accepted') return 'status-active';
            if (status === 'rejected') return 'status-offline';
            return 'status-pending';
        }

        function escapeHtml(value) {
            return String(value ?? '-')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function updateReportFilters(applications, config) {
            const colleges = [...new Set((applications || []).map((application) => application.college).filter(Boolean))];
            const majorList = [...new Set((applications || []).map((application) => application.major).filter(Boolean))];
            const configuredColleges = config?.colleges ? Object.values(config.colleges).map((college) => college.label || college.name || '').filter(Boolean) : [];
            const configuredMajors = config?.colleges ? Object.values(config.colleges).flatMap((college) => Array.isArray(college.majors) ? college.majors : []).filter(Boolean) : [];
            const allColleges = [...new Set([...configuredColleges, ...colleges])];
            const allMajors = [...new Set([...majorList, ...configuredMajors])];

            collegeSelect.innerHTML = '<option value="all">جميع الكليات</option>' + allColleges.map((college) => `<option value="${college}">${college}</option>`).join('');
            majorSelect.innerHTML = '<option value="all">جميع التخصصات</option>' + allMajors.map((major) => `<option value="${major}">${major}</option>`).join('');
        }

        function renderReports() {
            const type = document.getElementById('report-type').value;
            const college = collegeSelect.value;
            const major = majorSelect.value;
            const fromDate = document.getElementById('date-from').value;
            const toDate = document.getElementById('date-to').value;

            const filtered = (reportApplications || []).filter((item) => {
                const matchesType = type === 'all' || item.status === type;
                const matchesCollege = college === 'all' || item.college === college;
                const matchesMajor = major === 'all' || item.major === major;
                const from = fromDate ? parseDate(fromDate) : new Date(0);
                const to = toDate ? parseDate(toDate) : new Date();
                const itemDate = parseDate(item.date);
                const matchesDate = itemDate >= from && itemDate <= to;
                return matchesType && matchesCollege && matchesMajor && matchesDate;
            });

            reportSummaryText.textContent = `عدد النتائج: ${filtered.length}`;

            if (!filtered.length) {
                reportTableBody.innerHTML = '<tr><td colspan="5">لا توجد نتائج تطابق المعايير المحددة.</td></tr>';
                return;
            }

            reportTableBody.innerHTML = filtered.map((item) => `
                <tr>
                    <td>${escapeHtml(item.name)}</td>
                    <td>${escapeHtml(item.college)}</td>
                    <td>${escapeHtml(item.major)}</td>
                    <td>${escapeHtml(item.date)}</td>
                    <td><span class="badge ${getStatusClass(item.status)}">${escapeHtml(statusText(item.status))}</span></td>
                </tr>
            `).join('');
        }

        async function loadReports() {
            try {
                const [applicationsResponse, configResponse] = await Promise.all([
                    fetch('/api/officer/applications?status=all'),
                    fetch('/api/config')
                ]);

                const applicationsResult = await applicationsResponse.json();
                const configResult = await configResponse.json();
                if (!applicationsResponse.ok) throw new Error(applicationsResult.message || 'فشل في جلب البيانات');

                reportApplications = Array.isArray(applicationsResult.applications) ? applicationsResult.applications : [];
                const config = configResult.config || {};
                updateReportFilters(reportApplications, config);
                renderReports();
            } catch (error) {
                console.error(error);
                reportSummaryText.textContent = 'عدد النتائج: 0';
                reportTableBody.innerHTML = '<tr><td colspan="5">تعذر تحميل التقرير</td></tr>';
            }
        }

        reportForm.addEventListener('submit', (event) => {
            event.preventDefault();
            renderReports();
        });

        printReportBtn.addEventListener('click', () => {
            window.print();
        });

        (async function initializeReportPage() {
            await loadReports();
        })();
  
