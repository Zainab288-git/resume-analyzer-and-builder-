document.addEventListener('DOMContentLoaded', () => {
  const loadSampleBtn = document.getElementById('loadSampleBtn');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const resultsSection = document.getElementById('resultsSection');

  // Load sample data
  loadSampleBtn.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/resume/sample');
      if (res.ok) {
        const data = await res.json();
        fillForm(data);
      } else {
        // Fallback sample data if backend endpoint is loading
        fillForm(getFallbackSample());
      }
    } catch {
      fillForm(getFallbackSample());
    }
  });

  function fillForm(data) {
    if (data.personalInfo) {
      document.getElementById('fullName').value = data.personalInfo.fullName || '';
      document.getElementById('email').value = data.personalInfo.email || '';
      document.getElementById('phone').value = data.personalInfo.phone || '';
      document.getElementById('city').value = data.personalInfo.city || '';
      document.getElementById('linkedInUrl').value = data.personalInfo.linkedInUrl || '';
      document.getElementById('gitHubUrl').value = data.personalInfo.gitHubUrl || '';
      document.getElementById('summary').value = data.personalInfo.summary || '';
    }
    if (data.education) {
      document.getElementById('collegeName').value = data.education.collegeName || '';
      document.getElementById('degree').value = data.education.degree || '';
      document.getElementById('branch').value = data.education.branch || '';
      document.getElementById('graduationYear').value = data.education.graduationYear || '';
      document.getElementById('score').value = data.education.score || '';
    }
    if (data.skills) {
      document.getElementById('progLanguages').value = (data.skills.programmingLanguages || []).join(', ');
      document.getElementById('techSkills').value = (data.skills.technicalSkills || []).join(', ');
      document.getElementById('softSkills').value = (data.skills.softSkills || []).join(', ');
      document.getElementById('tools').value = (data.skills.toolsAndTechnologies || []).join(', ');
    }
  }

  function getFallbackSample() {
    return {
      personalInfo: {
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        phone: '+91 9876543210',
        city: 'Bengaluru, India',
        linkedInUrl: 'https://linkedin.com/in/aaravsharma-dev',
        gitHubUrl: 'https://github.com/aaravsharma-code',
        summary: 'Enthusiastic Software Engineer with hands-on experience in Java Spring Boot and React.'
      },
      education: {
        collegeName: 'National Institute of Technology',
        degree: 'B.Tech',
        branch: 'Computer Science and Engineering',
        graduationYear: '2025',
        score: '8.75 CGPA'
      },
      skills: {
        programmingLanguages: ['Java', 'SQL', 'JavaScript', 'Python'],
        technicalSkills: ['Spring Boot', 'REST APIs', 'React', 'PostgreSQL'],
        softSkills: ['Problem Solving', 'Team Collaboration'],
        toolsAndTechnologies: ['Git', 'Docker', 'Postman', 'Maven']
      }
    };
  }

  // Handle Analysis submission
  analyzeBtn.addEventListener('click', async () => {
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analyzing with Spring Boot...';

    const payload = {
      personalInfo: {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        city: document.getElementById('city').value,
        linkedInUrl: document.getElementById('linkedInUrl').value,
        gitHubUrl: document.getElementById('gitHubUrl').value,
        summary: document.getElementById('summary').value
      },
      education: {
        collegeName: document.getElementById('collegeName').value,
        degree: document.getElementById('degree').value,
        branch: document.getElementById('branch').value,
        graduationYear: document.getElementById('graduationYear').value,
        score: document.getElementById('score').value
      },
      skills: {
        programmingLanguages: document.getElementById('progLanguages').value.split(',').map(s => s.trim()).filter(Boolean),
        technicalSkills: document.getElementById('techSkills').value.split(',').map(s => s.trim()).filter(Boolean),
        softSkills: document.getElementById('softSkills').value.split(',').map(s => s.trim()).filter(Boolean),
        toolsAndTechnologies: document.getElementById('tools').value.split(',').map(s => s.trim()).filter(Boolean)
      },
      projects: [
        {
          title: 'Cloud-Based Task Orchestrator',
          description: 'Engineered distributed task system with Spring Boot and PostgreSQL.',
          technologies: ['Java', 'Spring Boot', 'PostgreSQL'],
          projectLink: 'https://github.com/aaravsharma-code/task-orchestrator'
        }
      ],
      experiences: [],
      certifications: [
        {
          name: 'Oracle Certified Associate: Java SE',
          issuingOrganization: 'Oracle',
          year: '2024'
        }
      ],
      fresher: true
    };

    try {
      const response = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      displayResults(data);
    } catch (err) {
      console.error(err);
      alert('Unable to contact Spring Boot backend directly. Ensure the backend is running at http://localhost:8080');
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = '🚀 Analyze Resume with Java Spring Boot';
    }
  });

  function displayResults(data) {
    if (!data || !data.scoreBreakdown) return;
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });

    const sb = data.scoreBreakdown;
    document.getElementById('totalScoreText').textContent = sb.totalScore;
    document.getElementById('tierText').textContent = 'Tier: ' + sb.performanceTier;
    document.getElementById('atsScoreText').textContent = sb.atsCompatibilityScore + '%';
    document.getElementById('executiveSummary').textContent = data.aiExecutiveSummary || '';

    // Render category-wise scores
    const breakdownGrid = document.getElementById('breakdownGrid');
    breakdownGrid.innerHTML = `
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Personal Info:</strong> ${sb.personalInfoScore} / ${sb.personalInfoMax}
      </div>
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Education:</strong> ${sb.educationScore} / ${sb.educationMax}
      </div>
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Technical Skills:</strong> ${sb.technicalSkillsScore} / ${sb.technicalSkillsMax}
      </div>
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Projects:</strong> ${sb.projectsScore} / ${sb.projectsMax}
      </div>
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Experience:</strong> ${sb.experienceScore} / ${sb.experienceMax}
      </div>
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Certifications:</strong> ${sb.certificationsScore} / ${sb.certificationsMax}
      </div>
      <div style="background:#FAF5FF; padding:12px; border-radius:8px;">
        <strong>Presentation:</strong> ${sb.presentationScore} / ${sb.presentationMax}
      </div>
    `;

    // Strengths
    const strengthsList = document.getElementById('strengthsList');
    strengthsList.innerHTML = (data.strengths || []).map(s => `<li>${s}</li>`).join('');

    // Suggestions
    const suggestionsList = document.getElementById('suggestionsList');
    suggestionsList.innerHTML = (data.personalizedSuggestions || []).map(s => `<li>${s}</li>`).join('');
  }
});
