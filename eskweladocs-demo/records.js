// =====================================================================
//  Student records and document maker (registrar only). Same for every school.
//  Uses helpers from admin.html: el, esc, showToast, printNode, supabaseClient.
// =====================================================================
const FIELDS = [   // key, label, names accepted in an imported file
    ['studentNo', 'Student number', ['studentnumber', 'studentno', 'studentid', 'idnumber', 'idno']],
    ['lrn', 'LRN', ['lrn', 'learnerreferencenumber']],
    ['lastName', 'Last name', ['lastname', 'surname', 'familyname']],
    ['firstName', 'First name', ['firstname', 'givenname']],
    ['middleName', 'Middle name', ['middlename']],
    ['suffix', 'Suffix', ['suffix', 'extension', 'nameextension']],
    ['sex', 'Sex', ['sex', 'gender']],
    ['birthDate', 'Birth date', ['birthdate', 'birthday', 'dateofbirth', 'dob']],
    ['level', 'Level', ['level', 'academiclevel']],
    ['program', 'Program or strand', ['programorstrand', 'program', 'course', 'strand', 'track']],
    ['yearLevel', 'Year or grade level', ['yearorgradelevel', 'yearlevel', 'gradelevel', 'year', 'grade']],
    ['schoolYear', 'School year', ['schoolyear', 'sy', 'academicyear']],
    ['status', 'Status', ['status', 'enrollmentstatus']],
    ['graduatedOn', 'Graduation date', ['graduationdate', 'dategraduated', 'graduatedon']],
    ['honors', 'Honors', ['honors', 'awards']],
    ['address', 'Address', ['address', 'homeaddress']]
];
const GRADE_FIELDS = [
    ['studentNo', 'Student number', ['studentnumber', 'studentno', 'studentid', 'idnumber', 'idno']],
    ['schoolYear', 'School year', ['schoolyear', 'sy', 'academicyear']],
    ['term', 'Term', ['term', 'semester', 'sem', 'quarter']],
    ['code', 'Subject code', ['subjectcode', 'coursecode', 'code']],
    ['title', 'Subject title', ['subjecttitle', 'coursetitle', 'subject', 'descriptivetitle', 'title', 'description']],
    ['units', 'Units', ['units', 'unit', 'credits']],
    ['grade', 'Final grade', ['finalgrade', 'grade', 'rating', 'average']],
    ['remarks', 'Remarks', ['remarks', 'remark', 'actiontaken']]
];
const STATUSES = ['Enrolled', 'Graduated', 'Transferred', 'Not enrolled'];
const CHOICES = { sex: ['Male', 'Female'], status: STATUSES, level: ['Senior High School', 'College / Undergraduate', 'Junior High School', 'Elementary', 'Graduate School'] };

const DEFAULT_SETUP = {
    address: '', registrarName: '', registrarTitle: 'School Registrar', headName: '', headTitle: 'School Head',
    templates: [
        { title: 'Certificate of Enrollment', kind: 'letter', forDocument: 'Certificate of Enrollment / Registration', signer: 'registrar', reminder: '',
          body: 'TO WHOM IT MAY CONCERN:\n\nThis is to certify that {{name}}, with student number {{student_no}}, is officially enrolled in {{program}}, {{year_level}}, for School Year {{school_year}}.\n\nThis certification is issued upon the request of {{mr_ms}} {{last_name}} for {{purpose}}.\n\nGiven this {{date}} at {{school_address}}.' },
        { title: 'Certificate of Good Moral Character', kind: 'letter', forDocument: 'Certificate of Good Moral Character', signer: 'head', reminder: 'Check the student\'s conduct record before you sign this.',
          body: 'TO WHOM IT MAY CONCERN:\n\nThis is to certify that {{name}}, with student number {{student_no}}, is known to this school as a person of good moral character and has no record of any major disciplinary action on file.\n\nThis certification is issued upon the request of {{mr_ms}} {{last_name}} for {{purpose}}.\n\nGiven this {{date}} at {{school_address}}.' },
        { title: 'Certificate of Graduation', kind: 'letter', forDocument: 'Certificate of Graduation', signer: 'registrar', reminder: '',
          body: 'TO WHOM IT MAY CONCERN:\n\nThis is to certify that {{name}}, with student number {{student_no}}, has completed all the requirements in {{program}} and graduated from this school on {{graduation_date}}{{with_honors}}.\n\nThis certification is issued upon the request of {{mr_ms}} {{last_name}} for {{purpose}}.\n\nGiven this {{date}} at {{school_address}}.' },
        { title: 'Official Transcript of Records', kind: 'transcript', forDocument: 'Transcript of Records (TOR)', signer: 'registrar', reminder: 'Compare every grade with the school\'s original records before you sign this.',
          body: 'Purpose: {{purpose}}' },
        { title: 'Student Permanent Record', kind: 'transcript', forDocument: 'Form 137 / SF10 (School-to-School Transfer)', signer: 'registrar', reminder: 'This is a record summary, not the official DepEd SF10 form. Use the SF10 form when the receiving school asks for it.',
          body: 'Purpose: {{purpose}}' },
        { title: 'Diploma (Duplicate Copy)', kind: 'diploma', forDocument: 'Diploma (Duplicate Copy)', signer: 'both', reminder: 'Follow your school\'s own rules for replacing a diploma.',
          body: 'To all who shall read these presents, greetings:\n\nBe it known that\n\n{{name}}\n\nhas satisfactorily completed the requirements in\n\n{{program}}\n\nand is awarded this Diploma{{with_honors}}.\n\nGiven on {{graduation_date}} at {{school_address}}.' }
    ]
};
const PLACES = {   // placeholder: what to fill in when it is empty
    name: 'Student name', last_name: 'Last name', student_no: 'Student number', lrn: 'LRN', mr_ms: 'Sex (for Mr. or Ms.)', program: 'Program or strand', year_level: 'Year or grade level',
    school_year: 'School year', birth_date: 'Birth date', address: 'Address', graduation_date: 'Graduation date', with_honors: '', purpose: 'Purpose', date: '', school: '',
    school_address: 'School address (Document setup)'
};

// ---------- Where records are kept: the database, or this browser in the demo ----------
const DEMO_KEY = 'eskweladocs_demo_records';
const Records = {
    async rpc(name, args) {
        const { data, error } = await supabaseClient.rpc(name, args);
        if (error) throw Object.assign(new Error(error.code === 'P0001' ? error.message : 'Could not reach the records. Check your internet and try again'), { shown: true });
        return data;
    },
    async rows(query) {
        const { data, error } = await query;
        if (error) throw Object.assign(new Error('Could not load the records. Check your internet and try again'), { shown: true });
        return data;
    },
    demo() {
        try { const d = JSON.parse(localStorage.getItem(DEMO_KEY)); if (d) return d; } catch (e) {}
        const s = (n, lastName, firstName, middleName, sex, level, program, yearLevel, status, graduatedOn, honors) => ({ id: `demo-${n}`, studentNo: `2024-000${n}`, lrn: '', lastName, firstName, middleName, suffix: '', sex,
            birthDate: `2003-0${n}-15`, level, program, yearLevel, schoolYear: status === 'Enrolled' ? '2026-2027' : '2025-2026', status, graduatedOn, honors, address: 'Sample Barangay, Sample City' });
        const g = (schoolYear, term, code, title, units, grade) => ({ schoolYear, term, code, title, units, grade, remarks: 'Passed' });
        const y = (a, b) => [g(a, '1st Semester', 'IT 101', 'Introduction to Computing', '3', '1.50'), g(a, '1st Semester', 'IT 102', 'Computer Programming 1', '3', '1.75'), g(a, '1st Semester', 'GE 1', 'Understanding the Self', '3', '1.25'),
            g(a, '2nd Semester', 'IT 103', 'Computer Programming 2', '3', '2.00'), g(a, '2nd Semester', 'GE 2', 'Purposive Communication', '3', '1.50'),
            g(b, '1st Semester', 'IT 201', 'Data Structures and Algorithms', '3', '1.75'), g(b, '1st Semester', 'IT 202', 'Information Management', '3', '1.50')];
        const IT = 'Bachelor of Science in Information Technology', COL = 'College / Undergraduate';
        return {
            students: [s(1, 'Student', 'Sample', 'A.', 'Female', COL, IT, '4th Year', 'Graduated', '2026-06-20', ''), s(2, 'Student', 'Sample', 'B.', 'Male', COL, IT, '4th Year', 'Graduated', '2026-06-20', 'Cum Laude'),
                s(3, 'Student', 'Sample', 'C.', 'Female', COL, IT, '3rd Year', 'Enrolled', '', ''), s(4, 'Student', 'Sample', 'D.', 'Male', 'Senior High School', 'STEM Strand', 'Grade 12', 'Enrolled', '', ''),
                s(5, 'Student', 'Sample', 'E.', 'Female', COL, IT, '4th Year', 'Graduated', '2026-06-20', ''), s(6, 'Student', 'Sample', 'F.', 'Male', COL, IT, '2nd Year', 'Enrolled', '', '')],
            grades: { 'demo-1': y('2022-2023', '2023-2024'), 'demo-2': y('2022-2023', '2023-2024'), 'demo-3': y('2024-2025', '2025-2026'), 'demo-5': y('2022-2023', '2023-2024') },
            setup: { ...DEFAULT_SETUP, address: 'Sample Street, Sample City', registrarName: 'SAMPLE REGISTRAR', headName: 'SAMPLE SCHOOL HEAD' }, issued: []
        };
    },
    keep(d) { localStorage.setItem(DEMO_KEY, JSON.stringify(d)); },

    async search(q, offset) {
        if (supabaseClient) return this.rpc('search_students', { p_q: q, p_offset: offset });
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        const all = this.demo().students.filter(s => words.every(w => [s.studentNo, s.lastName, s.firstName, s.middleName, s.lrn, s.program].join(' ').toLowerCase().includes(w)))
            .sort((a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName) || a.studentNo.localeCompare(b.studentNo));
        return { total: all.length, rows: all.slice(offset, offset + 50) };
    },
    async byNumber(no) {
        if (!supabaseClient) return this.demo().students.find(s => s.studentNo.toLowerCase() === no.trim().toLowerCase()) || null;
        const found = await this.search(no, 0);
        return found.rows.find(s => s.studentNo.toLowerCase() === no.trim().toLowerCase()) || null;
    },
    async save(rows, mode) {
        if (supabaseClient) return this.rpc('save_students', { p: rows, p_mode: mode });
        const d = this.demo();
        let added = 0, updated = 0, id;
        for (const r of rows) {
            const same = d.students.find(s => s.studentNo.toLowerCase() === r.studentNo.toLowerCase());
            if (mode === 'form' && same && same.id !== r.id) throw Object.assign(new Error('Another student already has this number'), { shown: true });
            const old = mode === 'form' ? d.students.find(s => s.id === r.id) : same;
            if (old) { Object.assign(old, mode === 'form' ? r : Object.fromEntries(Object.entries(r).filter(([, v]) => v !== '')), { id: old.id }); updated++; id = old.id; }
            else { id = crypto.randomUUID(); d.students.push({ ...Object.fromEntries(FIELDS.map(f => [f[0], ''])), ...r, id }); added++; }
        }
        this.keep(d);
        return { added, updated, id };
    },
    async remove(id) {
        if (supabaseClient) return this.rpc('delete_student', { p_id: id });
        const d = this.demo();
        d.students = d.students.filter(s => s.id !== id);
        delete d.grades[id];
        this.keep(d);
    },
    async grades(id) {
        if (!supabaseClient) return this.demo().grades[id] || [];
        const rows = await this.rows(supabaseClient.from('student_grades').select('school_year,term,code,title,units,grade,remarks').eq('student_id', id).order('id'));
        return rows.map(g => ({ schoolYear: g.school_year, term: g.term, code: g.code, title: g.title, units: g.units == null ? '' : String(g.units), grade: g.grade, remarks: g.remarks }));
    },
    async saveGrades(id, list) {
        if (supabaseClient) return this.rpc('save_grades', { p_id: id, p: list });
        const d = this.demo();
        d.grades[id] = list;
        this.keep(d);
    },
    async importGrades(list) {
        if (supabaseClient) return this.rpc('import_grades', { p: list });
        const d = this.demo(), key = g => [g.schoolYear, g.term, g.code, g.title].join('|').toLowerCase();
        for (const { studentNo, ...g } of list) {
            const s = d.students.find(x => x.studentNo.toLowerCase() === studentNo.toLowerCase());
            if (!s) throw Object.assign(new Error(`No student record for number ${studentNo}. Import the students first`), { shown: true });
            const mine = d.grades[s.id] ||= [], at = mine.findIndex(x => key(x) === key(g));
            if (at < 0) mine.push(g); else mine[at] = g;
        }
        this.keep(d);
    },
    async setup() {
        if (!supabaseClient) return this.demo().setup;
        const rows = await this.rows(supabaseClient.from('document_setup').select('data'));
        return rows.length ? rows[0].data : structuredClone(DEFAULT_SETUP);
    },
    async saveSetup(p) {
        if (supabaseClient) return this.rpc('save_document_setup', { p });
        const d = this.demo();
        d.setup = p;
        this.keep(d);
    },
    async issue(student, title, ref) {
        if (supabaseClient) return this.rpc('issue_document', { p_id: student.id, p_title: title, p_ref: ref });
        const d = this.demo(), at = new Date().toISOString(), controlNo = `DEMO-${String(d.issued.length + 1).padStart(6, '0')}`;
        d.issued.push({ control_no: controlNo, student_id: student.id, title, ref_code: ref, issued_by: 'demo registrar', issued_at: at });
        this.keep(d);
        return { controlNo, issuedAt: at };
    },
    async issued(id) {
        if (!supabaseClient) return this.demo().issued.filter(x => x.student_id === id).reverse();
        return this.rows(supabaseClient.from('issued_documents').select('control_no,title,ref_code,issued_by,issued_at').eq('student_id', id).order('id', { ascending: false }));
    }
};
const recordError = e => { console.error(e); showToast(e.shown ? `${e.message}.` : 'Something went wrong. Please try again.', 'error'); };

// ---------- Student list ----------
let stuRows = [], stuTotal = 0, stuTimer = null, stuTurn = 0;
let current = null;            // the student open in the form
let gradesDirty = false, studentDirty = false, setupDirty = false;
const INPUT = 'w-full text-sm font-normal p-2.5 rounded-lg border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-brand-500';
const fullName = s => [s.firstName, s.middleName, s.lastName, s.suffix].filter(Boolean).join(' ');
const listName = s => `${s.lastName}, ${[s.firstName, s.middleName, s.suffix].filter(Boolean).join(' ')}`;

function showRecordView(id) {
    ['recList', 'recStudent', 'recSetup', 'recMake'].forEach(v => el(v).classList.toggle('hidden', v !== id));
    window.scrollTo(0, 0);
}

async function openRecords() {
    el('adminDashboardContent').classList.add('hidden');
    el('recordsPanel').classList.remove('hidden');
    showRecordView('recList');
    await loadStudents(true);
}

function closeRecords() {
    if (!leaveOk()) return;
    el('recordsPanel').classList.add('hidden');
    el('adminDashboardContent').classList.remove('hidden');
}

function leaveOk() {
    if ((gradesDirty || studentDirty || setupDirty) && !confirm('Leave without saving your changes?')) return false;
    gradesDirty = studentDirty = setupDirty = false;
    return true;
}

// From a request, go back to the requests; otherwise to the student list
function backFromMaker() { if (making?.ref) closeRecords(); else backToList(); }

function backToList() { if (leaveOk()) { showRecordView('recList'); loadStudents(true); } }

// Called on sign-out, so no student data stays on the page
function clearRecords() {
    current = making = null;
    stuRows = []; importRows = [];
    gradesDirty = studentDirty = setupDirty = false;
    stuTurn++;
    ['stuList', 'gradeRows', 'issuedList', 'docPaper', 'importResult', 'stuFields', 'tplRows', 'stuTitle', 'makeStudent', 'makeNote', 'makeMissing', 'makeDoc'].forEach(id => { el(id).innerHTML = ''; });
    ['importText', 'stuSearch', 'importFile', 'makePurpose'].forEach(id => { el(id).value = ''; });
    el('importModal').classList.add('hidden');
    el('recordsPanel').classList.add('hidden');
}

function searchStudents() { clearTimeout(stuTimer); stuTimer = setTimeout(() => loadStudents(true), 250); }

async function loadStudents(fresh) {
    const turn = ++stuTurn;
    try {
        const found = await Records.search(el('stuSearch').value.trim(), fresh ? 0 : stuRows.length);
        if (turn !== stuTurn || !isAdminAuthenticated) return;   // a newer search is running, or signed out
        stuRows = fresh ? found.rows : [...stuRows, ...found.rows];
        stuTotal = found.total;
    } catch (e) { recordError(e); return; }
    el('stuCount').textContent = `${stuTotal.toLocaleString()} ${stuTotal === 1 ? 'student' : 'students'}`;
    el('stuMore').classList.toggle('hidden', stuRows.length >= stuTotal);
    el('stuList').innerHTML = stuRows.map((s, i) => `
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
            <div class="flex-1 min-w-[200px]"><div class="font-semibold text-slate-900">${esc(listName(s))}</div>
                <div class="text-[13px] text-slate-500">${esc([s.studentNo, s.program, s.yearLevel, s.status].filter(Boolean).join(' • '))}</div></div>
            <button type="button" onclick="openMaker(stuRows[${i}])" class="text-sm font-semibold px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white"><i class="fa-solid fa-file-lines"></i> Make document</button>
            <button type="button" onclick="openStudent(stuRows[${i}])" class="text-sm font-semibold px-3 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-700"><i class="fa-solid fa-pen"></i> Record</button>
        </div>`).join('') || `<p class="p-8 text-center text-slate-500">${el('stuSearch').value.trim() ? 'No student found.' : 'No students yet. Add one, or import your list from Excel.'}</p>`;
}

// ---------- One student ----------
async function openStudent(s) {
    current = s || null;
    const v = s || { schoolYear: '', status: 'Enrolled' };
    el('stuTitle').textContent = s?.id ? listName(s) : 'New student';
    el('stuFields').innerHTML = FIELDS.map(([k, label]) => {
        const need = ['studentNo', 'lastName', 'firstName'].includes(k), val = esc(v[k] || '');
        const box = k === 'sex' || k === 'status'
            ? `<select id="stu_${k}" class="mt-1 ${INPUT}"><option value=""></option>${CHOICES[k].map(c => `<option ${c === v[k] ? 'selected' : ''}>${c}</option>`).join('')}</select>`
            : `<input id="stu_${k}" ${need ? 'required' : ''} maxlength="${k === 'studentNo' ? 40 : 200}" autocomplete="off" value="${val}" ${k === 'level' ? 'list="levelNames"' : ''}
                ${/birthDate|graduatedOn/.test(k) ? 'type="date"' : ''} ${k === 'lrn' ? 'inputmode="numeric" pattern="[0-9]{12}" title="12 digits"' : ''} ${k === 'schoolYear' ? 'placeholder="2026-2027" pattern="[0-9]{4}-[0-9]{4}" title="Like 2026-2027"' : ''} class="mt-1 ${INPUT}">`;
        return `<label class="block text-sm font-semibold text-slate-700 ${k === 'address' ? 'sm:col-span-2' : ''}">${label}${need ? ' *' : ''}${box}</label>`;
    }).join('');
    studentDirty = gradesDirty = false;
    el('stuExtra').classList.toggle('hidden', !s?.id);
    el('stuDelete').classList.toggle('hidden', !s?.id);
    el('gradeRows').innerHTML = el('issuedList').innerHTML = '';
    showRecordView('recStudent');
    if (!s?.id) return;
    try {
        const [grades, issued] = await Promise.all([Records.grades(s.id), Records.issued(s.id)]);
        if (current !== s) return;
        grades.forEach(g => addGradeRow(g));
        el('issuedList').innerHTML = issued.map(d => `<div class="py-2 text-sm"><b>${esc(d.title)}</b> <span class="font-mono">${esc(d.control_no)}</span>
            <div class="text-[13px] text-slate-500">${esc(new Date(d.issued_at).toLocaleString('en-PH'))} by ${esc(d.issued_by || '')}${d.ref_code ? `, request ${esc(d.ref_code)}` : ''}</div></div>`).join('') || '<p class="text-sm text-slate-500">None yet.</p>';
    } catch (e) { recordError(e); showRecordView('recList'); }
}

async function saveStudent(e) {
    e.preventDefault();
    const btn = el('stuSave');
    const s = Object.fromEntries(FIELDS.map(([k]) => [k, el(`stu_${k}`).value.trim()]));
    if (current?.id) s.id = current.id;
    btn.disabled = true;
    try {
        const saved = await Records.save([s], 'form');
        studentDirty = false;
        showToast('Student saved.');
        if (current?.id) { Object.assign(current, s); el('stuTitle').textContent = listName(s); }
        else await openStudent({ ...s, id: saved.id });
    } catch (err) { recordError(err); }
    btn.disabled = false;
}

async function deleteStudent() {
    if (!current?.id || !confirm(`Permanently delete the record and grades of ${listName(current)}? This cannot be undone.`)) return;
    try {
        await Records.remove(current.id);
        studentDirty = gradesDirty = false;
        showToast('Student record deleted.');
        backToList();
    } catch (e) { recordError(e); }
}

function addGradeRow(g) {
    const last = el('gradeRows').lastElementChild;
    const from = k => last ? last.querySelector(`[data-k=${k}]`).value : '';
    const v = g || { schoolYear: from('schoolYear'), term: from('term') };
    const box = (k, w, more = '') => `<td class="p-1"><input data-k="${k}" aria-label="${GRADE_FIELDS.find(f => f[0] === k)[1]}" value="${esc(v[k] || '')}" ${more} class="${w} text-sm p-2 rounded border border-slate-300"></td>`;
    const tr = document.createElement('tr');
    tr.innerHTML = box('schoolYear', 'w-28', 'placeholder="2026-2027"') + box('term', 'w-32', 'placeholder="1st Semester"') + box('code', 'w-24') + box('title', 'w-64') + box('units', 'w-16', 'inputmode="decimal"') + box('grade', 'w-20') + box('remarks', 'w-24')
        + '<td class="p-1"><button type="button" aria-label="Remove subject" onclick="this.closest(\'tr\').remove(); gradesDirty = true" class="text-rose-500 p-2"><i class="fa-solid fa-trash"></i></button></td>';
    el('gradeRows').appendChild(tr);
    if (!g) { gradesDirty = true; tr.querySelector(v.schoolYear ? '[data-k=code]' : 'input').focus(); }
}

async function saveGrades() {
    const list = [...el('gradeRows').children].map(tr => Object.fromEntries([...tr.querySelectorAll('input')].map(i => [i.dataset.k, i.value.trim()])));
    const bad = list.findIndex(g => checkGrade(g));
    if (bad >= 0) { showToast(`Subject ${bad + 1}: ${checkGrade(list[bad])}.`, 'error'); return; }
    el('gradeSave').disabled = true;
    try { await Records.saveGrades(current.id, list); gradesDirty = false; showToast('Grades saved.'); }
    catch (e) { recordError(e); }
    el('gradeSave').disabled = false;
}

// ---------- Import from Excel ----------
let importRows = [];

function parseTable(text) {
    const first = text.split(/\r?\n/, 1)[0], sep = first.includes('\t') ? '\t' : first.split(';').length > first.split(',').length ? ';' : ',';
    const rows = [[]];
    let cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c !== '"') cell += c;
            else if (text[i + 1] === '"') { cell += '"'; i++; }
            else quoted = false;
        } else if (c === '"' && cell === '') quoted = true;
        else if (c === sep) { rows.at(-1).push(cell); cell = ''; }
        else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
        else if (c !== '\r') cell += c;
    }
    rows.at(-1).push(cell);
    return rows.map(r => r.map(x => x.trim()));
}

// Accepts 2004-02-29 and 02/29/2004 (month first, as Excel shows it here)
function cleanDate(v) {
    const m = v.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/), iso = m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : v;
    const d = new Date(`${iso}T00:00:00Z`);
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !isNaN(d) && d.toISOString().slice(0, 10) === iso ? iso : null;
}
const pick = (v, list) => list.find(x => x.toLowerCase() === v.toLowerCase()) ?? null;
const cleanYear = v => v.replace(/^SY\s*/i, '').replace(/\s*[-–—]\s*/g, '-');

function checkGrade(g) {
    if (!/^\d{4}-\d{4}$/.test(g.schoolYear || '')) return 'school year must look like 2026-2027';
    if (!g.term) return 'the term is missing';
    if (!g.title) return 'the subject title is missing';
    if (g.units && !/^\d{1,2}(\.\d{1,2})?$/.test(g.units)) return 'units must be a number';
    return '';
}

function checkStudent(s) {
    if (/E\+/i.test(s.studentNo + s.lrn)) return 'Excel shortened a long number. Format that column as Text in Excel, then try again';
    if (s.sex) { const x = pick(s.sex, ['Male', 'Female', 'M', 'F']); if (!x) return 'sex must be Male or Female'; s.sex = { M: 'Male', F: 'Female' }[x] || x; }
    if (s.status) { const x = pick(s.status, STATUSES); if (!x) return `status must be one of: ${STATUSES.join(', ')}`; s.status = x; }
    for (const k of ['birthDate', 'graduatedOn']) if (s[k]) { const d = cleanDate(s[k]); if (!d) return `"${s[k]}" is not a real date. Use month/day/year`; s[k] = d; }
    if (s.lrn && !/^\d{12}$/.test(s.lrn)) return 'LRN must be 12 digits';
    if (s.schoolYear && !/^\d{4}-\d{4}$/.test(s.schoolYear)) return 'school year must look like 2026-2027';
    return '';
}

function openImport() {
    importRows = [];
    el('importText').value = el('importFile').value = '';
    el('importResult').innerHTML = '';
    el('importGo').classList.add('hidden');
    el('importModal').classList.remove('hidden');
}

async function readImportFile(input) {
    const f = input.files[0];
    if (!f) return;
    if (!/\.(csv|txt|tsv)$/i.test(f.name)) { showToast('In Excel, choose File > Save As > CSV first. Or copy the cells and paste them here.', 'error'); input.value = ''; return; }
    if (f.size > 10 * 1024 * 1024) { showToast('That file is too large. Split it into smaller files.', 'error'); input.value = ''; return; }
    const bytes = await f.arrayBuffer();
    try { el('importText').value = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch (e) { el('importText').value = new TextDecoder('windows-1252').decode(bytes); }   // older Excel files, keeps ñ right
    checkImport();
}

const isGradeImport = () => el('importKind').value === 'grades';

function checkImport() {
    const fields = isGradeImport() ? GRADE_FIELDS : FIELDS;
    const table = parseTable(el('importText').value.replace(/^\uFEFF/, '')).map((cells, i) => ({ cells, line: i + 1 })).filter(r => r.cells.some(Boolean));
    const fail = msg => { importRows = []; el('importGo').classList.add('hidden'); el('importResult').innerHTML = `<p class="text-sm font-semibold text-rose-600">${esc(msg)}</p>`; };
    if (table.length < 2) return fail('Paste the column names and at least one row.');
    const heads = table[0].cells.map(h => h.toLowerCase().replace(/[^a-z]/g, ''));
    const at = {};
    fields.forEach(([k, , names]) => { at[k] = names.map(n => heads.indexOf(n)).find(i => i >= 0) ?? -1; });
    const need = isGradeImport() ? ['studentNo', 'schoolYear', 'term', 'title', 'grade'] : ['studentNo', 'lastName', 'firstName'];
    const missing = fields.filter(f => need.includes(f[0]) && at[f[0]] < 0).map(f => f[1]);
    if (missing.length) return fail(`These columns are missing: ${missing.join(', ')}. The first row must have the column names.`);
    const errors = [], seen = new Map();
    importRows = table.slice(1).map(({ cells, line }) => {
        const r = Object.fromEntries(fields.map(([k]) => [k, at[k] < 0 ? '' : cells[at[k]] || '']));
        r.schoolYear = cleanYear(r.schoolYear);
        const key = (isGradeImport() ? [r.studentNo, r.schoolYear, r.term, r.code, r.title] : [r.studentNo]).join('|').toLowerCase();
        const problem = !r.studentNo ? 'the student number is missing' : seen.has(key) ? `same as row ${seen.get(key)}` : isGradeImport() ? checkGrade(r) : checkStudent(r);
        seen.set(key, line);
        if (problem) errors.push(`Row ${line}: ${problem}.`);
        return r;
    });
    const unused = heads.map((h, i) => Object.values(at).includes(i) ? '' : table[0].cells[i]).filter(Boolean);
    const found = fields.filter(f => at[f[0]] >= 0);
    el('importResult').innerHTML = (errors.length
        ? `<p class="font-semibold text-rose-600">Fix ${errors.length} ${errors.length === 1 ? 'row' : 'rows'} first. Nothing was saved.</p><ul class="list-disc pl-5 text-sm text-rose-700">${errors.slice(0, 15).map(x => `<li>${esc(x)}</li>`).join('')}</ul>${errors.length > 15 ? `<p class="text-sm">And ${errors.length - 15} more.</p>` : ''}`
        : `<p class="font-semibold text-emerald-700">${importRows.length.toLocaleString()} ${importRows.length === 1 ? 'row is' : 'rows are'} ready. Check the first few:</p>`)
        + `<div class="overflow-x-auto mt-2"><table class="text-[13px] border-collapse"><tr>${found.map(f => `<th class="border border-slate-200 px-2 py-1 text-left whitespace-nowrap">${f[1]}</th>`).join('')}</tr>${importRows.slice(0, 5).map(r => `<tr>${found.map(f => `<td class="border border-slate-200 px-2 py-1 whitespace-nowrap">${esc(r[f[0]])}</td>`).join('')}</tr>`).join('')}</table></div>`
        + (unused.length ? `<p class="text-sm text-slate-500 mt-2">Not used: ${esc(unused.join(', '))}</p>` : '');
    if (errors.length) importRows = [];
    el('importGo').classList.toggle('hidden', !importRows.length);
    el('importGo').textContent = `Import ${importRows.length.toLocaleString()} ${isGradeImport() ? 'grades' : 'students'}`;
}

async function runImport() {
    const rows = importRows, grades = isGradeImport(), size = grades ? 400 : 250;
    if (!rows.length) return;
    // Same student together, so one student's grades are saved in one piece where possible
    if (grades) rows.sort((a, b) => a.studentNo.localeCompare(b.studentNo));
    el('importGo').disabled = true;
    let done = 0, added = 0, updated = 0;
    try {
        for (; done < rows.length; done += size) {
            el('importGo').textContent = `Saving ${done.toLocaleString()} of ${rows.length.toLocaleString()}...`;
            const part = rows.slice(done, done + size);
            if (grades) await Records.importGrades(part);
            else { const r = await Records.save(part, 'import'); added += r.added; updated += r.updated; }
        }
        showToast(grades ? `${rows.length.toLocaleString()} grades imported.` : `${added} students added, ${updated} updated.`);
        el('importModal').classList.add('hidden');
        importRows = [];
        loadStudents(true);
    } catch (e) {
        recordError(e);
        el('importResult').insertAdjacentHTML('afterbegin', `<p class="font-semibold text-rose-600">Stopped: ${esc(e.message)}. ${done ? `The first ${done.toLocaleString()} rows were saved. You can safely import the same file again.` : 'Nothing was saved.'}</p>`);
        el('importGo').textContent = 'Try again';
    }
    el('importGo').disabled = false;
}

function downloadCSV(name, rows) {
    const cell = v => { let t = String(v ?? ''); if (/^[=+\-@]/.test(t)) t = `'${t}`; return `"${t.replace(/"/g, '""')}"`; };
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function downloadSample() {
    if (isGradeImport()) downloadCSV('Grades_Template.csv', [GRADE_FIELDS.map(f => f[1]), ['2026-0001', '2026-2027', '1st Semester', 'IT 101', 'Introduction to Computing', '3', '1.50', 'Passed']]);
    else downloadCSV('Students_Template.csv', [FIELDS.map(f => f[1]), ['2026-0001', '', 'Dela Cruz', 'Juan', 'Santos', '', 'Male', '02/28/2004', 'College / Undergraduate', 'Bachelor of Science in Information Technology', '1st Year', '2026-2027', 'Enrolled', '', '', 'Sample City']]);
}

// The free database plan has no automatic backups, so the school can keep its own copy
async function backupRecords() {
    const btn = el('backupBtn');
    btn.disabled = true;
    try {
        const students = [], grades = [];
        for (let total = 1; students.length < total;) {
            const r = await Records.search('', students.length);
            total = r.total;
            if (!r.rows.length) break;
            students.push(...r.rows);
        }
        const no = Object.fromEntries(students.map(s => [s.id, s.studentNo]));
        if (supabaseClient) {
            for (let from = 0; ; from += 500) {
                const part = await Records.rows(supabaseClient.from('student_grades').select('student_id,school_year,term,code,title,units,grade,remarks').order('id').range(from, from + 499));
                grades.push(...part.map(g => [no[g.student_id], g.school_year, g.term, g.code, g.title, g.units, g.grade, g.remarks]));
                if (part.length < 500) break;
            }
        } else for (const s of students) grades.push(...(await Records.grades(s.id)).map(g => [s.studentNo, g.schoolYear, g.term, g.code, g.title, g.units, g.grade, g.remarks]));
        if (!isAdminAuthenticated) return;
        const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
        downloadCSV(`Students_Backup_${day}.csv`, [FIELDS.map(f => f[1]), ...students.map(s => FIELDS.map(f => s[f[0]]))]);
        setTimeout(() => downloadCSV(`Grades_Backup_${day}.csv`, [GRADE_FIELDS.map(f => f[1]), ...grades]), 600);
        showToast('Two backup files were downloaded. Keep them somewhere private.');
    } catch (e) { recordError(e); }
    btn.disabled = false;
}

// ---------- Document setup: signatories and wording ----------
let setupDocs = [];

async function openSetup() {
    try {
        const [s, settings] = await Promise.all([Records.setup(), window.loadPortalSettings(supabaseClient, true)]);
        setupDocs = settings.documents.map(d => d.name);
        ['address', 'registrarName', 'registrarTitle', 'headName', 'headTitle'].forEach(k => { el(`set_${k}`).value = s[k] || ''; });
        el('tplRows').innerHTML = '';
        s.templates.forEach(addTemplate);
        setupDirty = false;
        showRecordView('recSetup');
    } catch (e) { recordError(e); }
}

function addTemplate(t) {
    const isNew = !t;
    t = t || { title: '', kind: 'letter', forDocument: '', signer: 'registrar', reminder: '', body: 'TO WHOM IT MAY CONCERN:\n\nThis is to certify that {{name}} ...\n\nGiven this {{date}} at {{school_address}}.' };
    const opt = (list, v) => list.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('');
    const docs = [...new Set([...setupDocs, t.forDocument].filter(Boolean))];
    const L = 'block text-sm font-semibold text-slate-700';
    const box = document.createElement('details');
    box.className = 'tpl border border-slate-200 rounded-lg bg-white';
    box.open = isNew;
    box.innerHTML = `<summary class="cursor-pointer p-3 font-semibold">${esc(t.title || 'New document')}</summary>
        <div class="p-3 pt-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="${L}">Title printed on the document<input data-k="title" required maxlength="120" value="${esc(t.title)}" class="mt-1 ${INPUT}"></label>
            <label class="${L}">Used for this requested document<select data-k="forDocument" class="mt-1 ${INPUT}">${opt([['', 'None'], ...docs.map(d => [d, d])], t.forDocument)}</select></label>
            <label class="${L}">Type<select data-k="kind" class="mt-1 ${INPUT}">${opt([['letter', 'Certificate or letter'], ['transcript', 'Record with grades'], ['diploma', 'Diploma (sideways page)']], t.kind)}</select></label>
            <label class="${L}">Signed by<select data-k="signer" class="mt-1 ${INPUT}">${opt([['registrar', 'Registrar'], ['head', 'School head'], ['both', 'Both']], t.signer)}</select></label>
            <label class="${L} sm:col-span-2">Wording<textarea data-k="body" rows="9" maxlength="6000" class="mt-1 ${INPUT}">${esc(t.body)}</textarea></label>
            <label class="${L} sm:col-span-2">Reminder shown to staff, not printed (optional)<input data-k="reminder" maxlength="200" value="${esc(t.reminder)}" class="mt-1 ${INPUT}"></label>
            <button type="button" onclick="if (confirm('Remove this document?')) { this.closest('.tpl').remove(); setupDirty = true; }" class="justify-self-start text-sm text-rose-600 underline">Remove this document</button>
        </div>`;
    el('tplRows').appendChild(box);
    if (isNew) { setupDirty = true; box.querySelector('input').focus(); }
}

async function saveSetup(e) {
    e.preventDefault();
    const p = Object.fromEntries(['address', 'registrarName', 'registrarTitle', 'headName', 'headTitle'].map(k => [k, el(`set_${k}`).value.trim()]));
    p.templates = [...document.querySelectorAll('.tpl')].map(b => Object.fromEntries([...b.querySelectorAll('[data-k]')].map(i => [i.dataset.k, i.value.trim()])));
    const unknown = p.templates.flatMap(t => [...t.body.matchAll(/\{\{\s*([^}]*?)\s*\}\}/g)].map(m => m[1]).filter(k => !(k in PLACES)).map(k => `${t.title}: {{${k}}}`));
    if (!p.templates.length) { showToast('Keep at least one document.', 'error'); return; }
    if (unknown.length) { showToast(`Unknown blank in ${unknown[0]}. Use one from the list.`, 'error'); return; }
    el('setupSave').disabled = true;
    try { await Records.saveSetup(p); setupDirty = false; showToast('Document setup saved.'); }
    catch (err) { recordError(err); }
    el('setupSave').disabled = false;
}

// ---------- Document maker ----------
let making = null;   // { student, setup, grades, school, logo, ref, issued }
const PURPOSES = { Employment: 'employment purposes', 'Further Studies': 'further studies', 'Board Exam': 'board examination purposes', 'Personal Copy': 'personal reference' };

async function openMaker(student, wanted, request) {
    try {
        const [setup, grades, settings] = await Promise.all([Records.setup(), Records.grades(student.id), window.loadPortalSettings(supabaseClient, true)]);
        if (!isAdminAuthenticated) return;
        making = { student, setup, grades, school: settings.schoolName, logo: settings.logo, ref: request?.refCode || '', issued: {} };
        // For a paid request, list what the student asked for first
        const order = setup.templates.map((t, i) => ({ t, i, asked: Boolean(wanted?.includes(t.forDocument)) })).sort((a, b) => b.asked - a.asked);
        el('makeDoc').innerHTML = order.map(x => `<option value="${x.i}">${esc(x.t.title)}${x.asked ? ' (requested)' : ''}</option>`).join('');
        const noTemplate = (wanted || []).filter(w => !setup.templates.some(t => t.forDocument === w));
        el('makeNote').textContent = [request ? `Request ${request.refCode}: ${wanted.join(', ')}.` : '', noTemplate.length ? `No document is set up for: ${noTemplate.join(', ')}. Add it in Document setup.` : ''].filter(Boolean).join(' ');
        el('makePurpose').value = request ? PURPOSES[request.purpose] || request.purpose || '' : '';
        el('makeStudent').textContent = `${listName(student)} (${student.studentNo})`;
        el('recordsPanel').classList.remove('hidden');
        el('adminDashboardContent').classList.add('hidden');
        renderDocument();
        showRecordView('recMake');
    } catch (e) { recordError(e); }
}

async function makeForRequest(refCode) {
    const r = documentRequests.find(x => x.refCode === refCode);
    if (!r) return;
    try {
        const s = await Records.byNumber(r.studentId);
        if (s) { await openMaker(s, [].concat(r.documents || []), r); return; }
        if (!confirm(`There is no student record for number ${r.studentId} (${r.fullName}) yet. Add it now?`)) return;
        el('adminDashboardContent').classList.add('hidden');
        el('recordsPanel').classList.remove('hidden');
        const parts = r.fullName.trim().split(/\s+/);
        await openStudent({ studentNo: r.studentId, lastName: parts.length > 1 ? parts.pop() : '', firstName: parts.join(' '), level: r.academicLevel === 'Alumni / Graduate' ? '' : r.academicLevel, status: r.academicLevel === 'Alumni / Graduate' ? 'Graduated' : 'Enrolled' });
    } catch (e) { recordError(e); }
}

const longDate = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
function todayInWords() {
    const [y, m, d] = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' }).split('-').map(Number);
    const end = d % 100 >= 11 && d % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][d % 10] || 'th';
    return `${d}${end} day of ${new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long' })} ${y}`;
}

function renderDocument() {
    const { student: s, setup, grades, school, logo, issued } = making;
    const at = Number(el('makeDoc').value), t = setup.templates[at], control = issued[at];
    const values = {
        name: fullName(s).toUpperCase(), last_name: s.lastName, student_no: s.studentNo, lrn: s.lrn, mr_ms: { Male: 'Mr.', Female: 'Ms.' }[s.sex] || '', program: s.program, year_level: s.yearLevel,
        school_year: s.schoolYear, birth_date: s.birthDate && longDate(s.birthDate), address: s.address, graduation_date: s.graduatedOn && longDate(s.graduatedOn), with_honors: s.honors ? `, ${s.honors}` : '',
        purpose: el('makePurpose').value.trim(), date: todayInWords(), school, school_address: setup.address
    };
    const missing = new Set();
    // Text is made safe first; the only markup added is ours
    const fill = text => esc(text).replace(/\{\{\s*(\w+)\s*\}\}/g, (all, k) => {
        if (!(k in PLACES)) return all;
        if (!values[k] && PLACES[k]) { missing.add(PLACES[k]); return `<mark>[${PLACES[k]}]</mark>`; }
        return k === 'name' ? `<b>${esc(values[k])}</b>` : esc(values[k]);
    });
    const paras = t.body.split(/\n\s*\n/).map(p => `<p>${fill(p).replace(/\n/g, '<br>')}</p>`).join('');
    const sign = who => {
        const name = setup[`${who}Name`], role = setup[`${who}Title`];
        if (!name) missing.add(`${who === 'head' ? 'School head' : 'Registrar'}'s name (Document setup)`);
        return `<div class="sig"><b>${esc(name || '')}</b><span>${esc(role || '')}</span></div>`;
    };
    const signers = `<div class="sigs">${(t.signer === 'both' ? ['registrar', 'head'] : [t.signer === 'head' ? 'head' : 'registrar']).map(sign).join('')}</div>`;
    const head = `<div class="dochead">${window.isImageData(logo) ? `<img src="${logo}" alt="">` : ''}<div><b>${esc(school)}</b><br>${esc(setup.address)}</div></div>`;
    const foot = `<div class="docfoot"><span>Control no.: ${control ? esc(control.controlNo) : '(given when you print)'}</span><span>Not valid without the school seal and signature.</span></div>`;
    let body;
    if (t.kind === 'transcript') {
        if (!grades.length) missing.add('Grades');
        if (grades.some(g => !g.grade)) missing.add('A final grade for every subject');
        const line = (a, b) => b ? `<div><span>${a}:</span> <b>${esc(b)}</b></div>` : '';
        const groups = new Map();
        grades.forEach(g => { const k = `${g.schoolYear}|${g.term}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(g); });
        const termNo = x => ({ s: 90, m: 90 }[x.trim()[0]?.toLowerCase()] ?? (parseInt(x, 10) || (/first/i.test(x) ? 1 : /second/i.test(x) ? 2 : /third/i.test(x) ? 3 : 50)));
        const keys = [...groups.keys()].sort((a, b) => { const [ya, ta] = a.split('|'), [yb, tb] = b.split('|'); return ya.localeCompare(yb) || termNo(ta) - termNo(tb) || ta.localeCompare(tb); });
        // The signature stays on the same page as the last term, never alone on a page
        const tail = `<tr><td colspan="5" class="tail"><p class="end">*** Nothing follows ***</p>${paras}<p>Date issued: ${esc(new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Manila', dateStyle: 'long' }))}</p>${signers}${foot}</td></tr>`;
        body = `<div class="facts">${line('Name', listName(s).toUpperCase())}${line('Student no.', s.studentNo)}${line('LRN', s.lrn)}${line('Birth date', values.birth_date)}${line('Sex', s.sex)}${line('Program', s.program)}${line('Date graduated', values.graduation_date)}${line('Honors', s.honors)}${line('Address', s.address)}</div>
            <table><thead><tr class="who"><td colspan="5">${esc(listName(s).toUpperCase())}, ${esc(s.studentNo)}. Control no.: ${control ? esc(control.controlNo) : '(given when you print)'}</td></tr><tr><th>Code</th><th>Subject</th><th>Units</th><th>Final grade</th><th>Remarks</th></tr></thead>
            ${keys.map((k, n) => `<tbody ${n === keys.length - 1 ? 'class="last"' : ''}><tr class="term"><td colspan="5">${esc(k.replace('|', ', '))}</td></tr>${groups.get(k).map(g => `<tr><td>${esc(g.code)}</td><td>${esc(g.title)}</td><td>${esc(g.units)}</td><td>${esc(g.grade)}</td><td>${esc(g.remarks)}</td></tr>`).join('')}${n === keys.length - 1 ? tail : ''}</tbody>`).join('')}</table>`;
    } else body = `<div class="text">${paras}</div>`;
    el('docPaper').className = `docpaper ${t.kind} ${el('makePaper').value}`;
    el('docPaper').innerHTML = `<div class="doc ${t.kind}">${head}<h2>${esc(t.title)}</h2>${body}${t.kind === 'transcript' ? '' : signers + foot}</div>`;
    if (t.kind === 'diploma' && s.status !== 'Graduated') missing.add('Status set to Graduated');
    if (/\bis (officially |currently )?enrolled/i.test(t.body) && t.kind === 'letter' && s.status !== 'Enrolled') missing.add('Status set to Enrolled');
    const list = [...missing];
    el('makeMissing').classList.toggle('hidden', !list.length);
    el('makeMissing').textContent = list.length ? `Fill these in before printing: ${list.join(', ')}.` : '';
    el('makeReminder').classList.toggle('hidden', !t.reminder);
    el('makeReminder').textContent = t.reminder || '';
    el('makePrint').disabled = list.length > 0;
    el('makePrint').lastChild.textContent = control ? ' Print again' : ' Record and print';
}

const PAPERS = { a4: ['210mm', '297mm'], letter: ['8.5in', '11in'], long: ['8.5in', '13in'] };

async function printDocument() {
    const job = making, at = Number(el('makeDoc').value), t = job.setup.templates[at];
    if (!job.issued[at]) {
        el('makePrint').disabled = true;
        try { job.issued[at] = await Records.issue(job.student, t.title, job.ref); }
        catch (e) { recordError(e); el('makePrint').disabled = false; return; }
        if (making !== job) return;
        renderDocument();
    }
    const [w, h] = PAPERS[el('makePaper').value];
    printNode('docPaper', 0, t.kind === 'diploma' ? `@page { size: ${h} ${w}; margin: 15mm; }` : `@page { size: ${w} ${h}; margin: 18mm; }`);
}
