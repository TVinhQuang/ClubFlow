// These are the only applicant-supplied fields that can be serialized in a response.
export function publicProfile(input, filename) {
  return {
    studentName: input.studentName.trim(), studentId: input.studentId.trim(), email: input.email.trim(),
    year: input.year.trim(), major: input.major.trim(), motivation: input.motivation.trim(),
    cvFileName: filename, slotIds: input.slotIds
  };
}
