// Add the PA4 decision to a fresh copy of the original PA3 fixture data.
export function applyPa4Seed(accounts, applications) {
  accounts.push({ key: 'studentB', role: 'applicant', id: 'u-studentb', name: 'Student B',
    email: 'studentb@clubflow.test', password: 'studentb-demo' });
  const a01 = applications.find(application => application.id === 'A01');
  a01.internalNote = 'A01 screening: verify the writing sample at interview.';
  applications.push({
    id: 'A09', campaignId: a01.campaignId, positionId: a01.positionId, positionName: a01.positionName,
    departmentName: a01.departmentName, applicantId: 'u-studentb', studentName: 'Student B',
    studentId: '24127002', email: 'studentb@clubflow.test', year: 'Năm 2', major: 'Công nghệ thông tin',
    motivation: 'I would like to help write the club newsletter.', cvFileName: 'StudentB_Content_CV.pdf',
    slotIds: ['slot-am1'], status: 'rejected', internalNote: '', submittedAt: '2026-11-27T10:00',
    interview: null, assessment: null, outcome: null, outcomePublished: false
  });
}
