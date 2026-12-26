import getTeacherResultBackPath from "../resultBackPath";

const teacher = { isTeacherView: true };

describe("result page Back button for teachers", () => {
  test.each([
    ["listening", "/prepare/submissions?skill=listening"],
    ["reading-writing", "/prepare/submissions?skill=reading-writing"],
  ])("Prepare %s goes to the Prepare list, not Gateway", (skill, path) => {
    const submission = { skill, testType: `gateway-${skill}` };
    expect(getTeacherResultBackPath({ ...teacher, isPrepare: true, isGateway: true, submission })).toBe(path);
  });

  test.each([
    ["gateway-listening", "/admin/gateway-submissions?view=listening"],
    ["gateway-reading-writing", "/admin/gateway-submissions?view=reading"],
  ])("%s goes to the matching Gateway list", (testType, path) => {
    expect(getTeacherResultBackPath({ ...teacher, isGateway: true, submission: { testType } })).toBe(path);
  });

  test("students and Orange keep the default path", () => {
    expect(getTeacherResultBackPath({ isTeacherView: false, isPrepare: true })).toBeNull();
    expect(getTeacherResultBackPath({ ...teacher, submission: { testType: "ket-reading" } })).toBeNull();
  });
});
