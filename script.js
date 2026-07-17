const form = document.getElementById('patientForm');
const reportSection = document.getElementById('reportSection');
const reportOutput = document.getElementById('reportOutput');
const summaryText = document.getElementById('summaryText');
const downloadBtn = document.getElementById('downloadBtn');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const allReportsOutput = document.getElementById('allReportsOutput');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResult = document.getElementById('searchResult');
const loginSection = document.getElementById('loginSection');
const mainContent = document.getElementById('mainContent');
const loginBtn = document.getElementById('loginBtn');
const loginMessage = document.getElementById('loginMessage');

let currentReport = '';

function safeName(record) {
  return (record && (record.name || record.patientId || 'Unknown Patient')).toString().trim();
}

function normalizeRecord(record) {
  if (!record) return null;

  const normalized = {
    ...record,
    patientId: record.patientId || '',
    name: record.name || '',
    report: record.report || '',
    visits: Array.isArray(record.visits) ? record.visits : []
  };

  if (!normalized.name && normalized.patientId) {
    normalized.name = normalized.patientId;
  }

  if (!normalized.report && normalized.visits.length > 0) {
    normalized.report = normalized.visits[normalized.visits.length - 1];
  }

  return normalized;
}

function saveRecords() {
  localStorage.setItem('patientRecords', JSON.stringify(records));
}

let records = (JSON.parse(localStorage.getItem('patientRecords') || '[]') || [])
  .map(normalizeRecord)
  .filter(Boolean);

function updateSummary() {
  if (records.length === 0) {
    summaryText.textContent = 'No records yet.';
    return;
  }

  const lastPatient = safeName(records[records.length - 1]);
  summaryText.textContent = `Total patients recorded: ${records.length}. Last patient: ${lastPatient}`;
}

function calculateBMI(weight, height) {
  return weight / (height * height);
}

function getRedFlags(bp, temperature, heartRate, respiratoryRate, bloodSugar, bmi) {
  const flags = [];

  if (bp >= 160 || bp < 90) flags.push('Critical blood pressure');
  if (temperature >= 40) flags.push('High fever');
  if (heartRate > 120 || heartRate < 50) flags.push('Abnormal heart rate');
  if (respiratoryRate > 30) flags.push('Severe breathing problem');
  if (bloodSugar < 60 || bloodSugar > 250) flags.push('Critical blood sugar');
  if (bmi < 16 || bmi > 35) flags.push('Extreme BMI');

  return flags;
}

form.addEventListener('submit', function (event) {
  event.preventDefault();

  const data = {
    patientId: document.getElementById('patientId').value,
    name: document.getElementById('name').value,
    regNumber: document.getElementById('regNumber').value,
    gender: document.getElementById('gender').value,
    age: document.getElementById('age').value,
    address: document.getElementById('address').value,
    phone: document.getElementById('phone').value,
    emergencyContact: document.getElementById('emergencyContact').value,
    doctorName: document.getElementById('doctorName').value,
    checkupDate: document.getElementById('checkupDate').value,
    arrivalTime: document.getElementById('arrivalTime').value,
    transferHospital: document.getElementById('transferHospital').value,
    nextAppointment: document.getElementById('nextAppointment').value,
    pastIllnesses: document.getElementById('pastIllnesses').value,
    allergies: document.getElementById('allergies').value,
    currentMedications: document.getElementById('currentMedications').value,
    familyHistory: document.getElementById('familyHistory').value,
    comments: document.getElementById('comments').value,
    prescription: document.getElementById('prescription').value,
    bp: parseFloat(document.getElementById('bp').value),
    temperature: parseFloat(document.getElementById('temperature').value),
    heartRate: parseInt(document.getElementById('heartRate').value),
    respiratoryRate: parseInt(document.getElementById('respiratoryRate').value),
    bloodSugar: parseFloat(document.getElementById('bloodSugar').value),
    weight: parseFloat(document.getElementById('weight').value),
    height: parseFloat(document.getElementById('height').value)
  };

  const bmi = calculateBMI(data.weight, data.height);
  const redFlags = getRedFlags(data.bp, data.temperature, data.heartRate, data.respiratoryRate, data.bloodSugar, bmi);

  const report = [];
  report.push(`Patient ID: ${data.patientId}`);
  report.push(`Patient Name: ${data.name}`);
  report.push(`Registration Number: ${data.regNumber}`);
  report.push(`Gender: ${data.gender}`);
  report.push(`Age: ${data.age} years`);
  report.push(`Address: ${data.address}`);
  report.push(`Phone Number: ${data.phone}`);
  report.push(`Emergency Contact: ${data.emergencyContact}`);
  report.push(`Date of Checkup: ${data.checkupDate}`);
  report.push(`Doctor: ${data.doctorName}`);
  report.push(`Time of Arrival: ${data.arrivalTime}`);
  report.push(`Transfer to Other Hospital: ${data.transferHospital}`);
  report.push(`Next Appointment: ${data.nextAppointment || 'Not scheduled'}`);
  report.push(`Past Illnesses: ${data.pastIllnesses || 'None'}`);
  report.push(`Allergies: ${data.allergies || 'None'}`);
  report.push(`Current Medications: ${data.currentMedications || 'None'}`);
  report.push(`Family History: ${data.familyHistory || 'None'}`);
  report.push(`Comments: ${data.comments || 'None'}`);
  report.push(`Prescription: ${data.prescription || 'None'}`);
  report.push(`Blood Pressure: ${data.bp} mmHg`);
  report.push(`Temperature: ${data.temperature} °C`);
  report.push(`Heart Rate: ${data.heartRate} beats/min`);
  report.push(`Respiratory Rate: ${data.respiratoryRate} breaths/min`);
  report.push(`Blood Sugar: ${data.bloodSugar} mmol/L`);
  report.push(`Weight: ${data.weight} kg`);
  report.push(`Height: ${data.height} m`);
  report.push(`BMI: ${bmi.toFixed(2)} kg/m²`);

  let alertMessage = '';
  if (redFlags.length > 0) {
    alertMessage = 'MEDICAL ATTENTION ALERT: Needs urgent medical attention';
    report.push(alertMessage);
    report.push(`- ${redFlags.join('\n- ')}`);
  } else {
    report.push('Red Flags: None');
  }

  report.push('');
  report.push('Signed by: ' + data.doctorName);

  currentReport = report.join('\n');
  const alertHtml = redFlags.length > 0
    ? `<div class="medical-alert">${alertMessage}</div>`
    : '';
  reportOutput.innerHTML = `<pre>${currentReport}</pre>${alertHtml}`;
  reportSection.classList.remove('hidden');

  const existingIndex = records.findIndex((record) => {
    const sameId = data.patientId && record.patientId && record.patientId.toLowerCase() === data.patientId.toLowerCase();
    const sameName = !data.patientId && safeName(record).toLowerCase() === data.name.toLowerCase();
    return sameId || sameName;
  });

  if (existingIndex >= 0) {
    const existingRecord = records[existingIndex];
    existingRecord.patientId = data.patientId || existingRecord.patientId;
    existingRecord.name = data.name || existingRecord.name;
    existingRecord.regNumber = data.regNumber || existingRecord.regNumber;
    existingRecord.bmi = bmi.toFixed(2);
    existingRecord.doctorName = data.doctorName || existingRecord.doctorName;
    existingRecord.report = currentReport;
    existingRecord.visits = Array.isArray(existingRecord.visits) ? existingRecord.visits : [];
    existingRecord.visits.push(currentReport);
    records[existingIndex] = existingRecord;
  } else {
    records.push({
      patientId: data.patientId,
      name: data.name,
      regNumber: data.regNumber,
      bmi: bmi.toFixed(2),
      doctorName: data.doctorName,
      report: currentReport,
      visits: [currentReport]
    });
  }

  saveRecords();
  updateSummary();
  renderAllReports();
  form.reset();
});

function renderAllReports() {
  if (records.length === 0) {
    allReportsOutput.innerHTML = '<p>No records yet.</p>';
    return;
  }

  const allReports = records.map((record, index) => {
    const displayName = safeName(record);
    const displayReport = record.report || (record.visits && record.visits[record.visits.length - 1]) || 'No report available.';
    return `<div class="report-block"><h3>Patient ${index + 1}: ${displayName}</h3><pre>${displayReport}</pre></div>`;
  }).join('');

  allReportsOutput.innerHTML = allReports;
}

downloadBtn.addEventListener('click', function () {
  if (!currentReport) return;

  const printWindow = window.open('', '', 'width=800,height=900');
  if (!printWindow) return;

  printWindow.document.write('<html><head><title>Patient Report</title></head><body>');
  printWindow.document.write('<h2>Patient Report</h2><pre>' + currentReport + '</pre>');
  printWindow.document.write('</body></html>');
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
});

searchBtn.addEventListener('click', function () {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    searchResult.innerHTML = '<p>Please enter a patient name.</p>';
    return;
  }

  const found = records.find((record) => {
    const candidate = safeName(record).toLowerCase();
    const patientId = (record.patientId || '').toLowerCase();
    return candidate.includes(query) || patientId.includes(query);
  });
  if (!found) {
    searchResult.innerHTML = '<p>No patient found.</p>';
    return;
  }

  searchResult.innerHTML = `<div class="report-block"><h3>${found.name}</h3><pre>${found.report}</pre></div>`;
});

document.getElementById('clearBtn').addEventListener('click', function () {
  form.reset();
});

downloadAllBtn.addEventListener('click', function () {
  if (records.length === 0) return;

  const allText = records.map((record) => record.report || (record.visits && record.visits[record.visits.length - 1]) || 'No report available.').join('\n\n');
  const printWindow = window.open('', '', 'width=800,height=900');
  if (!printWindow) return;

  printWindow.document.write('<html><head><title>All Patient Reports</title></head><body>');
  printWindow.document.write('<h2>All Patient Reports</h2><pre>' + allText + '</pre>');
  printWindow.document.write('</body></html>');
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
});

function handleLogin() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (username === '223028691' && password === '223028691') {
    loginSection.classList.add('hidden');
    mainContent.classList.remove('hidden');
    loginMessage.textContent = '';
  } else {
    loginMessage.textContent = 'Invalid username or password. Please use 223028691 for both fields.';
  }
}

loginBtn.addEventListener('click', handleLogin);

document.getElementById('username').addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    handleLogin();
  }
});

document.getElementById('password').addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    handleLogin();
  }
});

updateSummary();
renderAllReports();
