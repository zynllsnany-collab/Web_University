
        const defaultDateConfig = {
            registrationDates: {
                startDate: '2026-08-15',
                endDate: '2026-10-10',
                status: 'active'
            }
        };

        async function loadDateConfig() {
            try {
                const response = await fetch('/api/config');
                if (response.ok) {
                    const result = await response.json();
                    if (result.config && result.config.registrationDates) {
                        localStorage.setItem('universityAdmissionConfig', JSON.stringify(result.config));
                        return result.config;
                    }
                }
            } catch (error) {
                console.warn('تعذر تحميل بيانات التواريخ من الخادم:', error);
            }

            const saved = localStorage.getItem('universityAdmissionConfig');
            if (!saved) return defaultDateConfig;
            try {
                const parsed = JSON.parse(saved);
                return parsed.registrationDates ? parsed : defaultDateConfig;
            } catch {
                return defaultDateConfig;
            }
        }

        function formatDate(value) {
            if (!value) return '';
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return value;
            return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
        }

        async function updateMainDates() {
            const config = await loadDateConfig();
            const start = document.getElementById('startDateText');
            const end = document.getElementById('endDateText');
            const status = document.getElementById('statusText');

            if (start) start.textContent = formatDate(config.registrationDates.startDate);
            if (end) end.textContent = formatDate(config.registrationDates.endDate);

            if (status) {
                const statusText = config.registrationDates.status === 'active'
                    ? '🟢 التسجيل متاح حالياً'
                    : config.registrationDates.status === 'closed'
                        ? '🔴 التسجيل مغلق'
                        : '🟡 قريباً (لم يبدأ بعد)';
                status.textContent = statusText;
            }
        }

        updateMainDates();
        setInterval(updateMainDates, 15000);
   
