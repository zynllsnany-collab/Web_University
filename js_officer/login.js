
   
        let officerRecords = [];

        const officerLoginForm = document.getElementById('officerLoginForm');
        const officerNameInput = document.getElementById('officerName');
        const officerEmailInput = document.getElementById('officerEmail');
        const officerCodeInput = document.getElementById('officerCode');

        function clearOfficerForm() {
            officerLoginForm.reset();
            officerEmailInput.value = '';
            officerEmailInput.removeAttribute('readonly');
            officerEmailInput.setAttribute('placeholder', 'سيظهر البريد تلقائياً بعد التحقق');
        }

        async function loadOfficerRecords() {
            try {
                const response = await fetch('/api/admin/officers');
                if (!response.ok) {
                    return;
                }
                const result = await response.json();
                officerRecords = result.officers || [];
            } catch (error) {
                console.error('Failed to load officer records', error);
            }
        }

        officerNameInput.addEventListener('blur', function () {
            const value = this.value.trim();
            const matchedOfficer = officerRecords.find(item => item.name === value);

            if (!matchedOfficer) {
                officerEmailInput.value = '';
                officerEmailInput.setAttribute('readonly', true);
                return;
            }

            officerEmailInput.value = matchedOfficer.email;
            officerEmailInput.setAttribute('readonly', true);
        });

        officerNameInput.addEventListener('copy', function (event) {
            event.preventDefault();
        });
        officerNameInput.addEventListener('cut', function (event) {
            event.preventDefault();
        });
        officerNameInput.addEventListener('paste', function (event) {
            event.preventDefault();
        });

        officerLoginForm.addEventListener('submit', async function (event) {
            event.preventDefault();

            const name = officerNameInput.value.trim();
            const email = officerEmailInput.value.trim();
            const code = officerCodeInput.value.trim();

            try {
                const response = await fetch('/api/officer/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, code })
                });

                const result = await response.json();
                if (!response.ok || !result.success) {
                    throw new Error(result.message || 'فشل تسجيل الدخول');
                }

                sessionStorage.setItem('officerName', result.officer.name);
                alert('تم تسجيل الدخول بنجاح');
                clearOfficerForm();
                window.location.href = 'officer_main.html';
            } catch (error) {
                alert(error.message || 'حدث خطأ أثناء تسجيل الدخول');
                clearOfficerForm();
                officerNameInput.focus();
            }
        });

        loadOfficerRecords();
  
