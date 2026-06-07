import { normalizeShotType, ZOOM_PRESETS } from "./shotSizes";
import type { Camera, StudioPlan, SubjectMarker } from "./types";

export const STORAGE_KEY = "studio-plan:v2";
const LEGACY_STORAGE_KEY = "studio-plan:v1";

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
      label: "Juontaja lähikuva",
      shotType: "LK",
      zoomLevel: "24x",
      notes: "Suunnattu juontajaan",
      x: 235,
      y: 170,
      rotation: 23,
    },
    {
      id: "cam-2",
      type: "camera",
      number: 2,
      label: "Vieras 1 lähikuva",
      shotType: "LK",
      zoomLevel: "24x",
      notes: "",
      x: 900,
      y: 175,
      rotation: 155,
    },
    {
      id: "cam-3",
      type: "camera",
      number: 3,
      label: "Laaja yleiskuva",
      shotType: "YK",
      zoomLevel: "14x",
      notes: "Pidä kaikki kohteet kuvassa",
      x: 245,
      y: 610,
      rotation: -45,
    },
    {
      id: "cam-4",
      type: "camera",
      number: 4,
      label: "Vieras 2 puolikuva",
      shotType: "PK",
      zoomLevel: "25x",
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
      name: "Juontaja",
      role: "juontaja",
      notes: "",
      x: 590,
      y: 330,
    },
    {
      id: "subject-2",
      type: "subject",
      name: "Vieras 1",
      role: "vieras",
      notes: "",
      x: 500,
      y: 455,
    },
    {
      id: "subject-3",
      type: "subject",
      name: "Vieras 2",
      role: "vieras",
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
  label: `Kamera ${number}`,
  shotType: "LK",
  zoomLevel: ZOOM_PRESETS[Math.min(number - 1, ZOOM_PRESETS.length - 1)],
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
    name: number === 1 ? "Juontaja" : `Vieras ${number - 1}`,
    role: number === 1 ? "juontaja" : "vieras",
    notes: "",
    x: 540 + (count % 3) * 70,
    y: 350 + (Math.floor(count / 3) % 2) * 80,
  };
};

export const loadPlan = (): StudioPlan => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as StudioPlan;
      if (
        parsed?.roomTemplate === "empty-room" &&
        Array.isArray(parsed.cameras) &&
        Array.isArray(parsed.subjects)
      ) {
        return migratePlan(parsed);
      }
    }

    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const migrated = migratePlan(JSON.parse(legacy));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  return seedPlan();
};

type LegacyCamera = Camera & {
  inputNumber?: string;
  lens?: string;
};

export const migratePlan = (plan: unknown): StudioPlan => {
  const candidate = plan as Partial<StudioPlan> | null;
  if (!candidate || !Array.isArray(candidate.cameras) || !Array.isArray(candidate.subjects)) {
    return seedPlan();
  }

  return {
    roomTemplate: "empty-room",
    cameras: candidate.cameras.map((camera, index) => {
      const legacyCamera = camera as LegacyCamera;
      return {
        id: legacyCamera.id ?? `cam-${index + 1}`,
        type: "camera",
        number: Number(legacyCamera.number) || index + 1,
        label: legacyCamera.label ?? `Kamera ${index + 1}`,
        shotType: normalizeShotType(legacyCamera.shotType),
        zoomLevel: legacyCamera.zoomLevel ?? legacyCamera.lens ?? "24x",
        notes: legacyCamera.notes ?? "",
        x: Number(legacyCamera.x) || 220,
        y: Number(legacyCamera.y) || 180,
        rotation: Number(legacyCamera.rotation) || 0,
      };
    }),
    subjects: candidate.subjects.map((subject, index) => ({
      id: subject.id ?? `subject-${index + 1}`,
      type: "subject",
      name: subject.name ?? (index === 0 ? "Juontaja" : `Vieras ${index}`),
      role: subject.role ?? (index === 0 ? "juontaja" : "vieras"),
      notes: subject.notes ?? "",
      x: Number(subject.x) || 540,
      y: Number(subject.y) || 350,
    })),
  };
};
