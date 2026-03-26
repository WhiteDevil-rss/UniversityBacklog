/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

export const getMockMarks = (student: string, subjectCode: string) => {
  if (typeof window === "undefined") return null;
  const key = `mock_marks_${student}_${subjectCode}`;
  const saved = localStorage.getItem(key);
  return saved ? parseInt(saved) : null;
};

export const setMockMarks = (student: string, subjectCode: string, marks: number) => {
  if (typeof window === "undefined") return;
  const key = `mock_marks_${student}_${subjectCode}`;
  localStorage.setItem(key, marks.toString());
};

export const getMockRequests = () => {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem("mock_requests");
  return saved ? JSON.parse(saved) : [];
};

export const saveMockRequest = (req: any) => {
  if (typeof window === "undefined") return;
  const current = getMockRequests();
  localStorage.setItem("mock_requests", JSON.stringify([...current, req]));
};

export const resolveMockRequest = (reqId: number, newMarks?: number) => {
  if (typeof window === "undefined") return;
  const current = getMockRequests();
  const request = current.find((r: any) => r.id === reqId);
  
  if (request && newMarks !== undefined) {
    setMockMarks(request.student, request.subjectCode, newMarks);
  }

  const updated = current.filter((r: any) => r.id !== reqId);
  localStorage.setItem("mock_requests", JSON.stringify(updated));
};
