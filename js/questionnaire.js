/* 
   CATALYZER+ Diagnostic Questionnaire & CATS Scholarship Engine
*/

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('questionnaireForm')) {
    initQuestionnaireEngine();
  }
  if (document.getElementById('resultsContainer')) {
    renderResultsEngine();
  }
});

let currentStep = 1;
const totalSteps = 5;

const questionnaireState = {
  studentClass: '',
  targetGoal: '',
  subjectScores: {
    physics: 70,
    chemistry: 70,
    maths: 70,
    biology: 70
  },
  quizAnswers: {},
  studentInfo: {
    name: '',
    phone: '',
    email: '',
    preferredTime: 'Morning'
  }
};

function initQuestionnaireEngine() {
  const stepElements = document.querySelectorAll('.q-step');
  const nextBtn = document.getElementById('nextStepBtn');
  const prevBtn = document.getElementById('prevStepBtn');
  const progressBar = document.querySelector('.progress-bar-fill');
  const stepIndicator = document.getElementById('stepIndicatorText');

  // Option selection logic for Step 1 & Step 2
  document.querySelectorAll('.q-option-card').forEach(card => {
    card.addEventListener('click', () => {
      const group = card.dataset.group;
      const value = card.dataset.value;

      document.querySelectorAll(`.q-option-card[data-group="${group}"]`).forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      if (group === 'class') questionnaireState.studentClass = value;
      if (group === 'goal') questionnaireState.targetGoal = value;
    });
  });

  // Range Slider handlers
  document.querySelectorAll('.custom-slider').forEach(slider => {
    const outputId = slider.dataset.output;
    const outputElem = document.getElementById(outputId);
    slider.addEventListener('input', (e) => {
      if (outputElem) outputElem.textContent = `${e.target.value}%`;
      const subject = slider.dataset.subject;
      if (subject) questionnaireState.subjectScores[subject] = parseInt(e.target.value);
    });
  });

  // Step Navigation
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;

      if (currentStep < totalSteps) {
        currentStep++;
        updateStepUI();
      } else {
        submitQuestionnaire();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        updateStepUI();
      }
    });
  }

  function updateStepUI() {
    stepElements.forEach((step, index) => {
      step.classList.toggle('active', index + 1 === currentStep);
    });

    if (progressBar) {
      progressBar.style.width = `${(currentStep / totalSteps) * 100}%`;
    }

    if (stepIndicator) {
      stepIndicator.textContent = `Step ${currentStep} of ${totalSteps}`;
    }

    if (prevBtn) {
      prevBtn.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
    }

    if (nextBtn) {
      nextBtn.innerHTML = currentStep === totalSteps 
        ? `Generate Assessment & CATS Scholarship <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`
        : `Continue Next Step <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
    }
  }

  function validateStep(step) {
    if (step === 1 && !questionnaireState.studentClass) {
      alert('Please select your current class to proceed.');
      return false;
    }
    if (step === 2 && !questionnaireState.targetGoal) {
      alert('Please select your target goal/course focus.');
      return false;
    }
    if (step === 5) {
      const name = document.getElementById('studentName')?.value.trim();
      const phone = document.getElementById('studentPhone')?.value.trim();
      if (!name || !phone) {
        alert('Please enter your Name and Mobile Number to receive your report.');
        return false;
      }
      questionnaireState.studentInfo.name = name;
      questionnaireState.studentInfo.phone = phone;
      questionnaireState.studentInfo.email = document.getElementById('studentEmail')?.value.trim() || '';
    }
    return true;
  }
}

function submitQuestionnaire() {
  // Calculate CATS Scholarship percentage (Up to 90%)
  const totalSubScore = Object.values(questionnaireState.subjectScores).reduce((a, b) => a + b, 0) / 4;
  let catsScholarshipPercent = 40;

  if (totalSubScore >= 85) catsScholarshipPercent = 90;
  else if (totalSubScore >= 75) catsScholarshipPercent = 75;
  else if (totalSubScore >= 60) catsScholarshipPercent = 60;
  else catsScholarshipPercent = 45;

  const resultData = {
    ...questionnaireState,
    overallScore: Math.round(totalSubScore),
    scholarshipPercent: catsScholarshipPercent,
    timestamp: new Date().toISOString()
  };

  sessionStorage.setItem('catalyzer_assessment_result', JSON.stringify(resultData));
  window.location.href = 'results.html';
}

/* Render Results Engine on results.html */
function renderResultsEngine() {
  const rawData = sessionStorage.getItem('catalyzer_assessment_result');
  
  // Default mock data if accessed directly
  const data = rawData ? JSON.parse(rawData) : {
    studentClass: 'Class XI',
    targetGoal: 'NEET Medical',
    overallScore: 82,
    scholarshipPercent: 75,
    studentInfo: { name: 'Prospective Student', phone: '9430920028', email: 'student@catalyzer.com' }
  };

  const nameElem = document.getElementById('resStudentName');
  const classElem = document.getElementById('resStudentClass');
  const scoreElem = document.getElementById('resScorePercent');
  const scholarshipElem = document.getElementById('resScholarshipBadge');
  const recommendedCourseElem = document.getElementById('resCourseTitle');

  if (nameElem) nameElem.textContent = data.studentInfo.name;
  if (classElem) classElem.textContent = `${data.studentClass} • ${data.targetGoal}`;
  if (scoreElem) scoreElem.textContent = `${data.overallScore}%`;
  if (scholarshipElem) scholarshipElem.textContent = `Eligible for Up to ${data.scholarshipPercent}% Scholarship via CATS`;
  if (recommendedCourseElem) recommendedCourseElem.textContent = `Recommended Program: ${data.targetGoal} Target Achievers Batch`;
}
