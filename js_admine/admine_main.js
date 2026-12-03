
        const adminGreeting = document.querySelector('.user-name');
        const storedAdminName = sessionStorage.getItem('adminName');
        if (storedAdminName) {
            adminGreeting.textContent = `مرحباً، ${storedAdminName}`;
        }

        const totalApplications = document.getElementById('totalApplications');
        const acceptedApplications = document.getElementById('acceptedApplications');
        const pendingApplications = document.getElementById('pendingApplications');
        const rejectedApplications = document.getElementById('rejectedApplications');
        const acceptedRate = document.getElementById('acceptedRate');
        const rejectedRate = document.getElementById('rejectedRate');
        const collegeSummaryList = document.getElementById('collegeSummaryList');
        const latestApplicationsList = document.getElementById('latestApplicationsList');
        const adminOfficersTableBody = document.getElementById('adminOfficersTableBody');

        function percent(value, total) {
            if (!total) return '0%';
            return `${Math.round((value / total) * 100)}%`;
        }

        function renderCollegeSummary(applications) {
            const grouped = applications.reduce((acc, item) => {
                acc[item.college] = (acc[item.college] || 0) + 1;
                return acc;
            }, {});

            const entries = Object.entries(grouped).slice(0, 4);
            const total = applications.length || 1;

            if (!entries.length) {
                collegeSummaryList.innerHTML = '<p class="empty-state">لا توجد بيانات كليات حتى الآن.</p>';
                return;
            }

            collegeSummaryList.innerHTML = entries.map(([college, count], index) => {
                const width = Math.max(10, Math.round((count / total) * 100));
                const colors = ['bar-blue', 'bar-green', 'bar-orange', 'bar-purple'];
                return `
                    <div class="progress-item">
                        <div class="item-info">
                            <span>${college}</span>
                            <span class="count">${count} طلب (${percent(count, total)})</span>
                        </div>
                        <div class="progress-bar-bg">
                            <div class="progress-bar ${colors[index % colors.length]}" style="width: ${width}%;"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderLatestApplications(applications) {
            if (!applications.length) {
                latestApplicationsList.innerHTML = '<p class="empty-state">لا توجد طلبات جديدة.</p>';
                return;
            }

            latestApplicationsList.innerHTML = applications.map((application) => `
                <div class="progress-item">
                    <div class="item-info">
                        <span>${application.name}</span>
                        <span class="count">${application.college} · ${application.status}</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar bar-teal" style="width: 75%;"></div>
                    </div>
                </div>
            `).join('');
        }

        async function loadSummary() {
            try {
                const summaryResponse = await fetch('/api/admin/summary');
                const summaryResult = await summaryResponse.json();
                if (!summaryResponse.ok) {
                    throw new Error(summaryResult.message || 'فشل في جلب البيانات');
                }

                const applicationsResponse = await fetch('/api/officer/applications?status=all');
                const applicationsResult = await applicationsResponse.json();
                const applications = applicationsResult.applications || [];

                totalApplications.textContent = summaryResult.total;
                acceptedApplications.textContent = summaryResult.accepted;
                pendingApplications.textContent = summaryResult.pending;
                rejectedApplications.textContent = summaryResult.rejected;
                acceptedRate.textContent = `${percent(summaryResult.accepted, summaryResult.total)} من الإجمالي`;
                rejectedRate.textContent = `${percent(summaryResult.rejected, summaryResult.total)} من الإجمالي`;

                renderCollegeSummary(applications);
                renderLatestApplications(summaryResult.latest || []);
            } catch (error) {
                console.error(error);
            }
        }

        async function loadOfficers() {
            try {
                const response = await fetch('/api/admin/officers');
                const result = await response.json();
                if (!response.ok) {
                    throw new Error('فشل في تحميل الموظفين');
                }

                adminOfficersTableBody.innerHTML = (result.officers || []).map((officer) => `
                    <tr>
                        <td>${officer.name}</td>
                        <td>${officer.email}</td>
                        <td>${officer.code}</td>
                        <td><span class="badge ${officer.status === 'active' ? 'status-active' : 'status-offline'}">${officer.status === 'active' ? 'نشط' : 'متوقف'}</span></td>
                    </tr>
                `).join('');
            } catch (error) {
                console.error(error);
            }
        }

        loadSummary();
        loadOfficers();
  
