
        const defaultConfig = {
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

        async function loadConfig() {
            try {
                const response = await fetch('/api/config');
                if (response.ok) {
                    const result = await response.json();
                    if (result.config) {
                        localStorage.setItem('universityAdmissionConfig', JSON.stringify(result.config));
                        return result.config;
                    }
                }
            } catch (error) {
                console.warn('فشل في جلب إعدادات الخادم، سيتم استخدام البيانات المحلية:', error);
            }

            const stored = localStorage.getItem('universityAdmissionConfig');
            if (!stored) {
                localStorage.setItem('universityAdmissionConfig', JSON.stringify(defaultConfig));
                return JSON.parse(JSON.stringify(defaultConfig));
            }
            try {
                return { ...defaultConfig, ...JSON.parse(stored) };
            } catch {
                localStorage.setItem('universityAdmissionConfig', JSON.stringify(defaultConfig));
                return JSON.parse(JSON.stringify(defaultConfig));
            }
        }

        async function saveConfig(config) {
            localStorage.setItem('universityAdmissionConfig', JSON.stringify(config));
            try {
                const response = await fetch('/api/config', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(config)
                });
                const result = await response.json();
                if (!response.ok) {
                    throw new Error(result.message || 'فشل حفظ الإعدادات');
                }
                return result.config || config;
            } catch (error) {
                console.warn('تعذر حفظ التهيئة في الخادم:', error);
                return config;
            }
        }

        async function populateDates() {
            const config = await loadConfig();
            document.getElementById('start-date').value = config.registrationDates.startDate;
            document.getElementById('end-date').value = config.registrationDates.endDate;
            document.getElementById('enroll-status').value = config.registrationDates.status;
            document.getElementById('dollar-rate').value = config.dollarRate || 850;
        }

        async function renderCollegeTable() {
            const config = await loadConfig();
            const tableBody = document.querySelector('#collegeMajorTable tbody');
            tableBody.innerHTML = '';
            Object.entries(config.colleges || {}).forEach(([key, college]) => {
                (college.majors || []).forEach(major => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${college.label || college.name || key}</td>
                        <td>${major}</td>
                        <td>
                            <button type="button" class="btn-edit" data-key="${key}" data-major="${major}">تعديل</button>
                            <button type="button" class="btn-delete" data-key="${key}" data-major="${major}">حذف</button>
                        </td>
                    `;
                    tableBody.appendChild(row);
                });
            });
        }

        async function renderCertificateTable() {
            const config = await loadConfig();
            const tableBody = document.querySelector('#certificateTable tbody');
            const certs = config.about.certificates || [];
            tableBody.innerHTML = certs.map((cert, index) => `
                <tr>
                    <td>${cert.title}</td>
                    <td>${cert.desc}</td>
                    <td>
                        <button type="button" class="btn-edit" data-index="${index}">تعديل</button>
                        <button type="button" class="btn-delete" data-index="${index}">حذف</button>
                    </td>
                </tr>
            `).join('');
        }

        async function loadAboutEditValues() {
            const config = await loadConfig();
            const stats = config.about.stats || [];
            document.getElementById('stat-1').value = stats[0]?.text || 'المركز 3 - محلياً في جودة التعليم العالي';
            document.getElementById('stat-2').value = stats[1]?.text || 'المركز 10 - عربياً ضمن الجامعات الأكثر إبتكاراً';
            document.getElementById('stat-3').value = stats[2]?.text || '100% - اعتماد أكاديمي ورسمي لكافة الكليات';
        }

        document.getElementById('admissionDatesForm').addEventListener('submit', async function (event) {
            event.preventDefault();
            const config = await loadConfig();
            config.registrationDates = {
                startDate: document.getElementById('start-date').value,
                endDate: document.getElementById('end-date').value,
                status: document.getElementById('enroll-status').value
            };
            await saveConfig(config);
            alert('تم حفظ مواعيد القبول بنجاح');
        });

        document.getElementById('dollarRateForm').addEventListener('submit', async function (event) {
            event.preventDefault();
            const config = await loadConfig();
            config.dollarRate = Number(document.getElementById('dollar-rate').value || 850);
            await saveConfig(config);
            alert('تم تحديث سعر صرف الدولار بنجاح');
        });

        document.getElementById('collegeMajorForm').addEventListener('submit', async function (event) {
            event.preventDefault();
            const config = await loadConfig();
            const selectedCollegeKey = document.getElementById('college-name').value;
            const customCollegeName = document.getElementById('college-custom-name').value.trim();
            const majorTitle = document.getElementById('major-title').value.trim();

            if (!majorTitle) {
                alert('يرجى إدخال اسم التخصص');
                return;
            }

            const finalCollegeKey = customCollegeName ? customCollegeName.replace(/\s+/g, '-').toLowerCase() : selectedCollegeKey;
            const finalCollegeLabel = customCollegeName || config.colleges[selectedCollegeKey]?.label || 'كلية جديدة';

            if (!config.colleges[finalCollegeKey]) {
                config.colleges[finalCollegeKey] = { label: finalCollegeLabel, majors: [] };
            }

            if (!config.colleges[finalCollegeKey].majors.includes(majorTitle)) {
                config.colleges[finalCollegeKey].majors.push(majorTitle);
            }

            await saveConfig(config);
            await renderCollegeTable();
            document.getElementById('major-title').value = '';
            document.getElementById('college-custom-name').value = '';
            alert('تم حفظ التخصص بنجاح');
        });

        document.getElementById('aboutStatsForm').addEventListener('submit', async function (event) {
            event.preventDefault();
            const config = await loadConfig();
            config.about.stats = [
                { value: 'المركز 3', text: document.getElementById('stat-1').value || 'المركز 3 - محلياً في جودة التعليم العالي' },
                { value: 'المركز 10', text: document.getElementById('stat-2').value || 'المركز 10 - عربياً ضمن الجامعات الأكثر إبتكاراً' },
                { value: '100%', text: document.getElementById('stat-3').value || '100% - اعتماد أكاديمي ورسمي لكافة الكليات' }
            ];
            await saveConfig(config);
            localStorage.setItem('universityAboutData', JSON.stringify(config.about));
            alert('تم حفظ بيانات الصفحة التعريفية بنجاح');
        });

        document.getElementById('certificateForm').addEventListener('submit', async function (event) {
            event.preventDefault();
            const config = await loadConfig();
            const title = document.getElementById('cert-title').value.trim();
            const desc = document.getElementById('cert-desc').value.trim();
            const fileInput = document.getElementById('cert-image');
            if (!title || !desc) {
                alert('يرجى إدخال عنوان الشهادة والوصف');
                return;
            }

            let imageUrl = '../picture/cert_accreditation.png';
            if (fileInput && fileInput.files && fileInput.files[0]) {
                const file = fileInput.files[0];
                const dataUrl = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.onerror = () => reject(new Error('فشل في قراءة الصورة'));
                    reader.readAsDataURL(file);
                });
                imageUrl = dataUrl;
            }

            config.about.certificates = Array.isArray(config.about.certificates) ? config.about.certificates : [];
            config.about.certificates.push({
                title,
                desc,
                image: imageUrl
            });

            const saved = await saveConfig(config);
            localStorage.setItem('universityAboutData', JSON.stringify((saved && saved.about) || config.about));
            await renderCertificateTable();
            document.getElementById('certificateForm').reset();
            alert('تم إضافة الشهادة بنجاح');
        });

        document.addEventListener('click', async function (event) {
            const button = event.target.closest('.btn-delete');
            if (button) {
                const config = await loadConfig();
                const key = button.dataset.key;
                const major = button.dataset.major;
                if (key && major) {
                    config.colleges[key].majors = (config.colleges[key].majors || []).filter(item => item !== major);
                    await saveConfig(config);
                    await renderCollegeTable();
                    alert('تم حذف التخصص بنجاح');
                }
                const index = button.dataset.index;
                if (index !== undefined) {
                    config.about.certificates.splice(Number(index), 1);
                    await saveConfig(config);
                    localStorage.setItem('universityAboutData', JSON.stringify(config.about));
                    await renderCertificateTable();
                    alert('تم حذف الشهادة بنجاح');
                }
            }

            const editButton = event.target.closest('.btn-edit');
            if (editButton) {
                const config = await loadConfig();
                const key = editButton.dataset.key;
                const major = editButton.dataset.major;
                if (key && major) {
                    const newMajor = prompt('عدل اسم التخصص', major);
                    if (newMajor && newMajor.trim()) {
                        const majors = config.colleges[key].majors || [];
                        const idx = majors.indexOf(major);
                        if (idx >= 0) majors[idx] = newMajor.trim();
                        config.colleges[key].majors = majors;
                        await saveConfig(config);
                        await renderCollegeTable();
                    }
                }
                const idx = editButton.dataset.index;
                if (idx !== undefined) {
                    const certs = config.about.certificates || [];
                    const current = certs[Number(idx)];
                    const newTitle = prompt('عدل عنوان الشهادة', current.title || '');
                    const newDesc = prompt('عدل الوصف', current.desc || '');
                    if (newTitle && newDesc) {
                        certs[Number(idx)] = { ...current, title: newTitle, desc: newDesc };
                        config.about.certificates = certs;
                        saveConfig(config);
                        localStorage.setItem('universityAboutData', JSON.stringify(config.about));
                        renderCertificateTable();
                    }
                }
            }
        });

        populateDates();
        renderCollegeTable();
        renderCertificateTable();
        loadAboutEditValues();
   
