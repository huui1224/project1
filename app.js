// 요소 선택
const nameInput = document.getElementById('name');
const numberInput = document.getElementById('number');
const gradeInput = document.getElementById('grade');
const addBtn = document.getElementById('add');
const list = document.getElementById('student-list');
const searchInput = document.getElementById('searchInput');

const statPresent = document.getElementById('stat-present');
const statLate = document.getElementById('stat-late');
const statAbsent = document.getElementById('stat-absent');
const statTotal = document.getElementById('stat-total');

const STORAGE_KEY = 'students';
let students = [];
let editIndex = null;

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}
function loadFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      students = JSON.parse(data);
    } catch {
      students = [];
    }
  }
}

function renderStudents(filtered=students) {
  list.innerHTML = '';
  filtered.forEach((stu, idx) => {
    const li = document.createElement('li');
    li.className = 'student-item';
    // 학생 정보 표시
    const infoDiv = document.createElement('div');
    infoDiv.className = 'student-info';
    const mainDiv = document.createElement('div');
    mainDiv.className = 'student-main';
    mainDiv.innerHTML = `
      <span class="student-name">${stu.name}</span>
      <span class="student-number">${stu.number}</span>
      <span class="student-grade">${stu.grade}학년</span>
    `;
    infoDiv.appendChild(mainDiv);
    // 출석 상태 radio group
    const attDiv = document.createElement('div');
    attDiv.className = 'attendance-group';
    ['출석','지각','결석'].forEach(state => {
      const id = `att_${state}_${idx}`;
      attDiv.innerHTML += `
        <label><input type="radio" name="att_${idx}" value="${state}" ${stu.attendance===state?'checked':''}>${state}</label>
      `;
    });
    infoDiv.appendChild(attDiv);
    li.appendChild(infoDiv);
    // 수정/삭제 버튼
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = '수정';
    editBtn.addEventListener('click', () => startEdit(idx));
    li.appendChild(editBtn);
    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.textContent = '삭제';
    delBtn.addEventListener('click', () => {
      students.splice(idx,1);
      update();
    });
    li.appendChild(delBtn);
    // 출석radio 이벤트 위임
    li.addEventListener('change', (e)=> {
      if(e.target.name === `att_${idx}`) {
        students[idx].attendance = e.target.value;
        update();
      }
    });
    list.appendChild(li);
  });
}

function updateStats() {
  const present = students.filter(s=>s.attendance==='출석').length;
  const late = students.filter(s=>s.attendance==='지각').length;
  const absent = students.filter(s=>s.attendance==='결석').length;
  statPresent.textContent = present;
  statLate.textContent = late;
  statAbsent.textContent = absent;
  statTotal.textContent = students.length;
}

function update() {
  saveToStorage();
  const q = searchInput.value.trim().toLowerCase();
  let filtered = students;
  if(q) {
    filtered = students.filter(s => s.name.toLowerCase().includes(q) || s.number.includes(q));
  }
  renderStudents(filtered);
  updateStats();
}

function resetInput() {
  nameInput.value = '';
  numberInput.value = '';
  gradeInput.value = '';
  nameInput.focus();
  editIndex = null;
  addBtn.textContent = '등록';
}

addBtn.addEventListener('click', ()=> {
  const name = nameInput.value.trim();
  const number = numberInput.value.trim();
  const grade = gradeInput.value.trim();
  if(!name||!number||!grade) {
    alert('이름, 학번, 학년 모두 입력하세요.');
    return;
  }
  if(editIndex!==null) {
    students[editIndex] = {...students[editIndex], name, number, grade};
  } else {
    students.push({name, number, grade, attendance: '출석'});
  }
  resetInput();
  update();
});

function startEdit(idx) {
  const s = students[idx];
  nameInput.value = s.name;
  numberInput.value = s.number;
  gradeInput.value = s.grade;
  nameInput.focus();
  editIndex = idx;
  addBtn.textContent = '수정';
}

searchInput.addEventListener('input', update);

[nameInput, numberInput, gradeInput].forEach(inp => {
  inp.addEventListener('keydown', function(e) {
    if(e.key==='Enter') addBtn.click();
  });
});

loadFromStorage();
update();
