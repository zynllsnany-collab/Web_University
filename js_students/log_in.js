const defaultCollegeData = {
    engineering: {
        label: 'كلية الهندسة',
        majors: ['هندسة مدنية', 'هندسة معمارية', 'هندسة كهربائية', 'تقنية معلومات', 'أمن سيبراني']
    },
    medicine: {
        label: 'كلية الطب',
        majors: ['طب بشري', 'طب أسنان', 'صيدلة']
    },
    business: {
        label: 'كلية العلوم الإدارية',
        majors: ['إدارة أعمال', 'محاسبة', 'التسويق الرقمي']
    }
};

let sharedConfig = { colleges: defaultCollegeData };

const studentForm = document.getElementById('studentForm');
const studentNameInput = document.getElementById('studentName');
const studentGradeInput = document.getElementById('studentGrade');
const collegeSelect = document.getElementById('colleges');
const majorSelect = document.getElementById('majors');

async function loadAdmissionConfig() {
    try {
        const response = await fetch('/api/config');
        if (response.ok) {
            const result = await response.json();
            if (result.config) {
                sharedConfig = result.config;
                localStorage.setItem('universityAdmissionConfig', JSON.stringify(result.config));
                return result.config;
            }
        }
    } catch (error) {
        console.warn('فشل في تحديث بيانات القبول من الخادم، سيتم استخدام النسخة المحلية:', error);
    }

    const stored = localStorage.getItem('universityAdmissionConfig');
    if (!stored) {
        sharedConfig = { colleges: defaultCollegeData };
        return { colleges: defaultCollegeData };
    }
    try {
        const parsed = JSON.parse(stored);
        sharedConfig = parsed && parsed.colleges ? parsed : { colleges: defaultCollegeData };
        return sharedConfig;
    } catch {
        sharedConfig = { colleges: defaultCollegeData };
        return { colleges: defaultCollegeData };
    }
}

function getAdmissionConfig() {
    return sharedConfig && sharedConfig.colleges ? sharedConfig : { colleges: defaultCollegeData };
}

function getAllowedCollegesByGrade(score) {
    const grade = Number(score);
    if (Number.isNaN(grade) || grade < 60) return [];
    if (grade >= 60 && grade < 70) return ['business'];
    if (grade >= 70 && grade < 80) return ['engineering', 'business', 'medicine'];
    if (grade >= 80 && grade <= 100) return Object.keys(getAdmissionConfig().colleges);
    return [];
}

function renderCollegeOptions() {
    const config = getAdmissionConfig();
    const colleges = config.colleges || defaultCollegeData;
    const gradeValue = Number(studentGradeInput.value);
    const allowedColleges = getAllowedCollegesByGrade(gradeValue);

    collegeSelect.innerHTML = '<option value="" selected disabled>اختر الكلية...</option>';

    Object.entries(colleges).forEach(([key, college]) => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = college.label || college.name || key;

        if (!Number.isNaN(gradeValue) && gradeValue >= 60 && !allowedColleges.includes(key)) {
            option.disabled = true;
        }

        collegeSelect.appendChild(option);
    });

    majorSelect.innerHTML = '<option value="" selected disabled>اختر الكلية أولاً...</option>';
    majorSelect.disabled = true;
}

function renderMajors(selectedCollege) {
    const config = getAdmissionConfig();
    const colleges = config.colleges || defaultCollegeData;
    const selected = colleges[selectedCollege];

    majorSelect.innerHTML = '<option value="" selected disabled>اختر التخصص...</option>';

    if (!selected) {
        majorSelect.disabled = true;
        return;
    }

    selected.majors.forEach(function(major) {
        const option = document.createElement('option');
        option.value = major;
        option.textContent = major;
        majorSelect.appendChild(option);
    });

    majorSelect.disabled = false;
}

function validateStudentName(name) {
    const trimmed = name.trim();
    if (!trimmed) return 'يرجى إدخال الاسم';

    const words = trimmed.split(/\s+/);
    if (words.length < 4 || words.length > 5) {
        return 'يجب أن يتكون الاسم من 4 أو 5 أسماء فقط';
    }

    const regex = /^[\u0621-\u064A\s]+$/;
    if (!regex.test(trimmed)) {
        return 'يجب أن يحتوي الاسم على حروف عربية فقط';
    }

    return '';
}

function validateStudentGrade(score) {
    const value = Number(score);
    if (Number.isNaN(value)) return 'يرجى إدخال نسبة الثانوية';
    if (value < 0 || value > 100) return 'يجب أن تكون النسبة بين 0 و 100';
    if (value < 60) return 'لا يمكنك التقديم لأن النسبة أقل من 60';
    return '';
}

studentGradeInput.addEventListener('input', function () {
    const grade = Number(this.value);
    if (!this.value) {
        renderCollegeOptions();
        return;
    }
    if (Number.isNaN(grade) || grade < 0 || grade > 100) {
        renderCollegeOptions();
        return;
    }
    renderCollegeOptions();
});

(async function initializeStudentForm() {
    await loadAdmissionConfig();
    renderCollegeOptions();
})();

setInterval(async () => {
    await loadAdmissionConfig();
    renderCollegeOptions();
}, 10000);

collegeSelect.addEventListener('change', function () {
    renderMajors(this.value);
});

studentForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const nameError = validateStudentName(studentNameInput.value);
    if (nameError) {
        alert(nameError);
        studentNameInput.focus();
        return;
    }

    const gradeError = validateStudentGrade(studentGradeInput.value);
    if (gradeError) {
        alert(gradeError);
        studentGradeInput.focus();
        return;
    }

    if (!collegeSelect.value) {
        alert('يرجى اختيار الكلية');
        collegeSelect.focus();
        return;
    }

    if (!majorSelect.value) {
        alert('يرجى اختيار التخصص');
        majorSelect.focus();
        return;
    }

    const allowed = getAllowedCollegesByGrade(studentGradeInput.value);
    if (allowed.length && !allowed.includes(collegeSelect.value)) {
        alert('هذه الكلية غير متاحة لنسبة الثانوية الحالية. اختر كلية مناسبة لمعدل الطالب.');
        return;
    }

    const studentName = studentNameInput.value.trim();
    const collegeLabel = collegeSelect.options[collegeSelect.selectedIndex].textContent.trim();
    const majorLabel = majorSelect.options[majorSelect.selectedIndex].textContent.trim();

    const application = {
        name: studentName,
        college: collegeLabel,
        major: majorLabel,
        grade: Number(studentGradeInput.value),
        date: new Date().toISOString().slice(0, 10).replace(/-/g, '/'),
        status: 'pending'
    };

    fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(application)
    })
        .then(async (response) => {
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || 'فشل حفظ الطلب');
            }

            alert('تم إرسال طلبك بنجاح، وسيتم مراجعة الطلب من قبل لجنة القبول.');
            studentForm.reset();
            renderCollegeOptions();
        })
        .catch((error) => {
            console.error(error);
            alert(error.message || 'تعذر إرسال الطلب إلى الخادم، يرجى المحاولة مرة أخرى.');
        });
});

renderCollegeOptions();

