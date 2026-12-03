
        const storedAdminName2 = sessionStorage.getItem('adminName');
        const adminNameLabel = document.querySelector('.user-name');
        if (storedAdminName2) {
            adminNameLabel.textContent = `مرحباً، ${storedAdminName2}`;
        }

        const staffForm = document.getElementById('staffForm');
        const staffTableBody = document.getElementById('staffTableBody');

        async function loadStaff() {
            try {
                const response = await fetch('/api/admin/officers');
                const result = await response.json();
                if (!response.ok) throw new Error(result.message || 'فشل في جلب الموظفين');

                staffTableBody.innerHTML = (result.officers || []).map((officer) => `
                    <tr>
                        <td>${officer.name}</td>
                        <td>${officer.email}</td>
                        <td>${officer.code}</td>
                        <td><span class="badge ${officer.status === 'active' ? 'status-active' : 'status-offline'}">${officer.status === 'active' ? 'نشط' : 'متوقف'}</span></td>
                        <td class="action-buttons">
                            <button class="btn-edit" data-action="toggle" data-id="${officer.id}">${officer.status === 'active' ? 'تجميد' : 'تفعيل'}</button>
                            <button class="btn-delete" data-action="delete" data-id="${officer.id}">حذف</button>
                        </td>
                    </tr>
                `).join('');
            } catch (error) {
                console.error(error);
                staffTableBody.innerHTML = '<tr><td colspan="5">تعذر تحميل الموظفين</td></tr>';
            }
        }

        staffForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const formData = new FormData(staffForm);
            const payload = {
                name: formData.get('name').trim(),
                email: formData.get('email').trim(),
                code: formData.get('code').trim()
            };

            try {
                const response = await fetch('/api/admin/officers', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || 'فشل في إضافة الموظف');
                }

                alert('تم إضافة الموظف بنجاح');
                staffForm.reset();
                loadStaff();
            } catch (error) {
                alert(error.message || 'حدث خطأ أثناء إضافة الموظف');
            }
        });

        document.addEventListener('click', async (event) => {
            const button = event.target.closest('button');
            if (!button) return;

            const { action, id } = button.dataset;
            if (!id) return;

            if (action === 'delete') {
                if (!confirm('هل تريد حذف هذا الموظف؟')) return;
                const response = await fetch(`/api/admin/officers/${id}`, { method: 'DELETE' });
                const result = await response.json();
                if (response.ok) {
                    alert('تم حذف الموظف');
                    loadStaff();
                } else {
                    alert(result.message || 'فشل حذف الموظف');
                }
            }

            if (action === 'toggle') {
                const row = button.closest('tr');
                const status = row.querySelector('.badge').textContent.trim() === 'نشط' ? 'inactive' : 'active';
                const response = await fetch(`/api/admin/officers/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status })
                });
                const result = await response.json();
                if (response.ok) {
                    alert('تم تحديث حالة الموظف');
                    loadStaff();
                } else {
                    alert(result.message || 'فشل تحديث حالة الموظف');
                }
            }
        });

        loadStaff();
   
