export type ObjectType = "camera" | "subject";

export type ShotType = "CU" | "MCU" | "MS" | "WS" | "OTS";

export type Camera = {
  id: string;
  type: "camera";
  number: number;
  label: string;
  shotType: ShotType | string;
  inputNumber: string;
  lens: string;
  notes: string;
  x: number;
  y: number;
  rotation: number;
};

export type SubjectMarker = {
  id: string;
  type: "subject";
  name: string;
  role: string;
  notes: string;
  x: number;
  y: number;
};

export type StudioPlan = {
  roomTemplate: "empty-room";
  cameras: Camera[];
  subjects: SubjectMarker[];
};

export type Selection =
  | {
      type: ObjectType;
      id: string;
    }
  | null;
