
        let adminRecords = [];

        const adminLoginForm = document.getElementById('adminLoginForm');
        const adminNameInput = document.getElementById('adminName');
        const adminEmailInput = document.getElementById('adminEmail');
        const adminCodeInput = document.getElementById('adminCode');

        function clearAdminForm() {
            adminLoginForm.reset();
            adminEmailInput.value = '';
            adminEmailInput.removeAttribute('readonly');
            adminEmailInput.setAttribute('placeholder', 'سيظهر البريد تلقائياً بعد التحقق');
        }

        async function loadAdminRecords() {
            try {
                const response = await fetch('/api/admin/accounts');
                if (!response.ok) {
                    return;
                }
                const result = await response.json();
                adminRecords = result.admins || [];
            } catch (error) {
                console.error('Failed to load admin records', error);
            }
        }

        adminNameInput.addEventListener('blur', function () {
            const value = this.value.trim();
            const matchedAdmin = adminRecords.find(item => item.name === value);

            if (!matchedAdmin) {
                adminEmailInput.value = '';
                adminEmailInput.setAttribute('readonly', true);
                return;
            }

            adminEmailInput.value = matchedAdmin.email;
            adminEmailInput.setAttribute('readonly', true);
        });

        adminNameInput.addEventListener('copy', function (event) {
            event.preventDefault();
        });
        adminNameInput.addEventListener('cut', function (event) {
            event.preventDefault();
        });
        adminNameInput.addEventListener('paste', function (event) {
            event.preventDefault();
        });

        adminLoginForm.addEventListener('submit', async function (event) {
            event.preventDefault();

            const name = adminNameInput.value.trim();
            const email = adminEmailInput.value.trim();
            const code = adminCodeInput.value.trim();

            try {
                const response = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, code })
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || 'بيانات المدير غير صحيحة');
                }

                sessionStorage.setItem('adminName', result.admin.name);
                alert('تم تسجيل الدخول بنجاح');
                clearAdminForm();
                window.location.href = 'admine_main.html';
            } catch (error) {
                alert(error.message || 'حدث خطأ أثناء تسجيل الدخول');
                clearAdminForm();
                adminNameInput.focus();
            }
        });

        loadAdminRecords();
    