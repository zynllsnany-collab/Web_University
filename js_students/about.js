
      const defaultAboutData = {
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
                {
                    title: 'الاعتماد الأكاديمي الرسمي',
                    desc: 'ترخيص واعتراف رسمي كامل لكافة كليات وبرامج الجامعة من وزارة التعليم العالي.',
                    image: '../picture/cert_accreditation.png'
                },
                {
                    title: 'المركز الثالث محلياً',
                    desc: 'شهادة التميز والجودة الأكاديمية في مجالات الهندسة وتكنولوجيا المعلومات.',
                    image: '../picture/cert_ranking.png'
                },
                {
                    title: 'شهادة الجودة العالمية ISO 9001',
                    desc: 'اعتماد نظام إدارة الجودة الأكاديمية والتطبيق الإداري للخدمات الطلابية.',
                    image: '../picture/cert_iso.png'
                },
                {
                    title: 'درع التميز في الابتكار البرمجي',
                    desc: 'جائزة التميز في تطوير الأنظمة البرمجية والبنية التحتية التكنولوجية.',
                    image: '../picture/trophy_innovation.png'
                }
            ]
        };

        async function loadAboutData() {
            try {
                const response = await fetch('/api/config');
                if (response.ok) {
                    const result = await response.json();
                    if (result.config && result.config.about) {
                        localStorage.setItem('universityAboutData', JSON.stringify(result.config.about));
                        renderAbout(result.config.about);
                        return;
                    }
                }
            } catch (error) {
                console.warn('تعذر تحميل بيانات حول الجامعة من الخادم:', error);
            }

            const saved = localStorage.getItem('universityAboutData');
            const data = saved ? JSON.parse(saved) : defaultAboutData;
            renderAbout(data || defaultAboutData);
        }

        function renderAbout(data) {
            document.getElementById('aboutTitle').textContent = data.title || defaultAboutData.title;
            document.getElementById('aboutIntro').textContent = data.intro || defaultAboutData.intro;
            document.getElementById('visionTitle').textContent = data.visionTitle || defaultAboutData.visionTitle;
            document.getElementById('visionText').textContent = data.visionText || defaultAboutData.visionText;
            document.getElementById('missionTitle').textContent = data.missionTitle || defaultAboutData.missionTitle;
            document.getElementById('missionText').textContent = data.missionText || defaultAboutData.missionText;
            document.getElementById('goalTitle').textContent = data.goalTitle || defaultAboutData.goalTitle;
            document.getElementById('goalText').textContent = data.goalText || defaultAboutData.goalText;

            const stats = data.stats || defaultAboutData.stats;
            document.getElementById('stat1Value').textContent = stats[0]?.value || defaultAboutData.stats[0].value;
            document.getElementById('stat1Text').textContent = stats[0]?.text || defaultAboutData.stats[0].text;
            document.getElementById('stat2Value').textContent = stats[1]?.value || defaultAboutData.stats[1].value;
            document.getElementById('stat2Text').textContent = stats[1]?.text || defaultAboutData.stats[1].text;
            document.getElementById('stat3Value').textContent = stats[2]?.value || defaultAboutData.stats[2].value;
            document.getElementById('stat3Text').textContent = stats[2]?.text || defaultAboutData.stats[2].text;

            const certs = data.certificates || defaultAboutData.certificates;
            const certGrid = document.getElementById('certificatesGrid');
            certGrid.innerHTML = certs.map(cert => `
                <div class="cert-card">
                    <div class="cert-img-wrapper">
                        <img src="${cert.image}" alt="${cert.title}">
                    </div>
                    <div class="cert-info">
                        <h3>${cert.title}</h3>
                        <p>${cert.desc}</p>
                    </div>
                </div>
            `).join('');
        }

        loadAboutData();
        setInterval(loadAboutData, 15000);

