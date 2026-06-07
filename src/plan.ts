import type { Camera, StudioPlan, SubjectMarker } from "./types";

export const STORAGE_KEY = "studio-plan:v1";

export const emptyPlan = (): StudioPlan => ({
  roomTemplate: "empty-room",
  cameras: [],
  subjects: [],
});

export const seedPlan = (): StudioPlan => ({
  roomTemplate: "empty-room",
  cameras: [
    {
      id: "cam-1",
      type: "camera",
      number: 1,
      label: "Host close-up",
      shotType: "CU",
      inputNumber: "1",
      lens: "50mm",
      notes: "Aimed at host",
      x: 235,
      y: 170,
      rotation: 23,
    },
    {
      id: "cam-2",
      type: "camera",
      number: 2,
      label: "Guest 1 close-up",
      shotType: "CU",
      inputNumber: "2",
      lens: "50mm",
      notes: "",
      x: 900,
      y: 175,
      rotation: 155,
    },
    {
      id: "cam-3",
      type: "camera",
      number: 3,
      label: "Wide overall",
      shotType: "WS",
      inputNumber: "3",
      lens: "16mm",
      notes: "Keep all subjects framed",
      x: 245,
      y: 610,
      rotation: -45,
    },
    {
      id: "cam-4",
      type: "camera",
      number: 4,
      label: "Guest 2 medium",
      shotType: "MS",
      inputNumber: "4",
      lens: "35mm",
      notes: "",
      x: 930,
      y: 610,
      rotation: -135,
    },
  ],
  subjects: [
    {
      id: "subject-1",
      type: "subject",
      name: "Host",
      role: "host",
      notes: "",
      x: 590,
      y: 330,
    },
    {
      id: "subject-2",
      type: "subject",
      name: "Guest 1",
      role: "guest",
      notes: "",
      x: 500,
      y: 455,
    },
    {
      id: "subject-3",
      type: "subject",
      name: "Guest 2",
      role: "guest",
      notes: "",
      x: 705,
      y: 455,
    },
  ],
});

export const createCamera = (number: number): Camera => ({
  id: `cam-${crypto.randomUUID()}`,
  type: "camera",
  number,
  label: `Camera ${number}`,
  shotType: "CU",
  inputNumber: String(number),
  lens: "50mm",
  notes: "",
  x: 180 + ((number - 1) % 4) * 120,
  y: 130 + (Math.floor((number - 1) / 4) % 3) * 90,
  rotation: 30,
});

export const createSubject = (count: number): SubjectMarker => {
  const number = count + 1;
  return {
    id: `subject-${crypto.randomUUID()}`,
    type: "subject",
    name: number === 1 ? "Host" : `Guest ${number - 1}`,
    role: number === 1 ? "host" : "guest",
    notes: "",
    x: 540 + (count % 3) * 70,
    y: 350 + (Math.floor(count / 3) % 2) * 80,
  };
};

export const loadPlan = (): StudioPlan => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return seedPlan();
    }

    const parsed = JSON.parse(saved) as StudioPlan;
    if (
      parsed?.roomTemplate === "empty-room" &&
      Array.isArray(parsed.cameras) &&
      Array.isArray(parsed.subjects)
    ) {
      return parsed;
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  return seedPlan();
};
