import {
  Camera,
  Copy,
  Download,
  Grid3X3,
  Info,
  Languages,
  Printer,
  RotateCcw,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import Konva from "konva";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Arrow,
  Circle,
  Group,
  Label,
  Layer,
  Line,
  Rect,
  Stage,
  Tag,
  Text,
} from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import {
  createCamera,
  createSubject,
  emptyPlan,
  loadPlan,
  seedPlan,
  STORAGE_KEY,
} from "./plan";
import { copy, LANGUAGE_KEY, type Language } from "./i18n";
import { SHOT_SIZES, ZOOM_PRESETS } from "./shotSizes";
import type { Camera as CameraPlan, Selection, ShotType, StudioPlan, SubjectMarker } from "./types";

const STAGE_WIDTH = 1200;
const STAGE_HEIGHT = 780;
const ROOM = { x: 70, y: 58, width: 1060, height: 660 };
const GRID_SIZE = 82.5;
const CAMERA_COLORS = ["#0f9f9c", "#f59e0b", "#2587d8", "#15a391", "#7c3aed", "#dc2626"];

const selectionColor = "#0f9f9c";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function colorForCamera(camera: CameraPlan) {
  return CAMERA_COLORS[(camera.number - 1) % CAMERA_COLORS.length];
}

function isTextInput(target: Element | null) {
  if (!target) {
    return false;
  }

  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.hasAttribute("contenteditable");
}

function loadLanguage(): Language {
  return window.localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "fi";
}

function nextCameraNumber(plan: StudioPlan) {
  return plan.cameras.reduce((highest, camera) => Math.max(highest, camera.number), 0) + 1;
}

function cameraBounds(point: { x: number; y: number }) {
  return {
    x: clamp(point.x, ROOM.x + 36, ROOM.x + ROOM.width - 36),
    y: clamp(point.y, ROOM.y + 36, ROOM.y + ROOM.height - 36),
  };
}

function subjectBounds(point: { x: number; y: number }) {
  return {
    x: clamp(point.x, ROOM.x + 42, ROOM.x + ROOM.width - 42),
    y: clamp(point.y, ROOM.y + 42, ROOM.y + ROOM.height - 42),
  };
}

type CameraNodeProps = {
  camera: CameraPlan;
  selected: boolean;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
  onRotateStart: (event: KonvaEventObject<MouseEvent | TouchEvent>) => void;
};

function CameraNode({ camera, selected, onSelect, onMove, onRotateStart }: CameraNodeProps) {
  const color = colorForCamera(camera);

  return (
    <Group
      x={camera.x}
      y={camera.y}
      rotation={camera.rotation}
      draggable
      dragBoundFunc={cameraBounds}
      onClick={onSelect}
      onTap={onSelect}
      onDragMove={(event) => onMove(event.target.x(), event.target.y())}
      onDragEnd={(event) => onMove(event.target.x(), event.target.y())}
    >
      <Line
        points={[8, 0, 198, -62, 218, 0, 198, 62]}
        closed
        fill={color}
        opacity={0.18}
        stroke={color}
        strokeWidth={1.5}
      />
      <Arrow
        points={[18, 0, 190, 0]}
        pointerLength={13}
        pointerWidth={13}
        fill={color}
        stroke={color}
        strokeWidth={2}
        opacity={0.45}
      />
      <Group>
        <Rect
          x={-26}
          y={-18}
          width={44}
          height={36}
          cornerRadius={5}
          fill="#111827"
          stroke={selected ? color : "#020617"}
          strokeWidth={selected ? 4 : 2}
          shadowColor={selected ? color : "#000000"}
          shadowBlur={selected ? 12 : 4}
          shadowOpacity={selected ? 0.32 : 0.18}
        />
        <Rect x={-18} y={-12} width={22} height={24} cornerRadius={3} fill="#334155" opacity={0.92} />
        <Line points={[16, -12, 45, -24, 45, 24, 16, 12]} closed fill="#111827" stroke="#020617" strokeWidth={2} />
        <Rect x={20} y={-7} width={16} height={14} cornerRadius={2} fill="#475569" />
      </Group>
      <Group x={-70} y={-44} rotation={-camera.rotation}>
        <Rect width={42} height={42} cornerRadius={7} fill={color} shadowColor="#000" shadowBlur={6} shadowOpacity={0.18} />
        <Text
          text={String(camera.number)}
          width={42}
          height={42}
          align="center"
          verticalAlign="middle"
          fill="#ffffff"
          fontStyle="bold"
          fontSize={25}
        />
      </Group>
      {selected ? (
        <Group>
          <Circle
            x={-48}
            y={0}
            radius={9}
            fill="#ffffff"
            stroke={selectionColor}
            strokeWidth={3}
            onMouseDown={onRotateStart}
            onTouchStart={onRotateStart}
          />
          <Line points={[-34, 0, -48, 0]} stroke={selectionColor} strokeWidth={2} dash={[4, 4]} />
        </Group>
      ) : null}
    </Group>
  );
}

type SubjectNodeProps = {
  subject: SubjectMarker;
  selected: boolean;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
};

function SubjectNode({ subject, selected, onSelect, onMove }: SubjectNodeProps) {
  return (
    <Group
      x={subject.x}
      y={subject.y}
      draggable
      dragBoundFunc={subjectBounds}
      onClick={onSelect}
      onTap={onSelect}
      onDragMove={(event) => onMove(event.target.x(), event.target.y())}
      onDragEnd={(event) => onMove(event.target.x(), event.target.y())}
    >
      <Circle
        radius={38}
        fill="#ffffff"
        stroke={selected ? "#0f9f9c" : "#3f6212"}
        strokeWidth={selected ? 4 : 3}
        shadowColor="#000"
        shadowBlur={selected ? 10 : 4}
        shadowOpacity={selected ? 0.15 : 0.09}
      />
      <Text
        text={subject.name}
        width={74}
        x={-37}
        y={-10}
        align="center"
        fill="#111827"
        fontSize={15}
        fontStyle="bold"
        wrap="word"
      />
    </Group>
  );
}

function RoomLayer({ showGrid }: { showGrid: boolean }) {
  const gridLines = [];

  if (showGrid) {
    for (let x = ROOM.x + GRID_SIZE; x < ROOM.x + ROOM.width; x += GRID_SIZE) {
      gridLines.push(<Line key={`v-${x}`} points={[x, ROOM.y, x, ROOM.y + ROOM.height]} stroke="#d8d1c5" strokeWidth={1} dash={[5, 5]} />);
    }
    for (let y = ROOM.y + GRID_SIZE; y < ROOM.y + ROOM.height; y += GRID_SIZE) {
      gridLines.push(<Line key={`h-${y}`} points={[ROOM.x, y, ROOM.x + ROOM.width, y]} stroke="#d8d1c5" strokeWidth={1} dash={[5, 5]} />);
    }
  }

  return (
    <>
      <Rect x={0} y={0} width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="#f7f5f0" />
      <Rect
        x={ROOM.x}
        y={ROOM.y}
        width={ROOM.width}
        height={ROOM.height}
        fill="#fbfaf6"
        stroke="#4b4a45"
        strokeWidth={6}
      />
      {gridLines}
      <Rect x={ROOM.x + 470} y={ROOM.y - 4} width={90} height={8} fill="#f7f5f0" />
      <Line points={[ROOM.x + 470, ROOM.y - 2, ROOM.x + 515, ROOM.y + 43, ROOM.x + 560, ROOM.y - 2]} stroke="#8a8175" strokeWidth={2} />
      <Rect x={ROOM.x + 500} y={ROOM.y + ROOM.height - 4} width={60} height={8} fill="#f7f5f0" />
      <Line points={[ROOM.x + 500, ROOM.y + ROOM.height + 2, ROOM.x + 560, ROOM.y + ROOM.height + 48]} stroke="#8a8175" strokeWidth={2} />
      <Rect x={ROOM.x + 260} y={ROOM.y - 12} width={82} height={10} fill="#d6d2c9" stroke="#81786f" />
      <Rect x={ROOM.x + 700} y={ROOM.y - 12} width={82} height={10} fill="#d6d2c9" stroke="#81786f" />
      <Rect x={ROOM.x + 260} y={ROOM.y + ROOM.height + 2} width={82} height={10} fill="#d6d2c9" stroke="#81786f" />
      <Rect x={ROOM.x + 700} y={ROOM.y + ROOM.height + 2} width={82} height={10} fill="#d6d2c9" stroke="#81786f" />
      <Rect x={ROOM.x - 20} y={ROOM.y + 90} width={10} height={96} fill="#d6d2c9" stroke="#81786f" />
      <Rect x={ROOM.x + ROOM.width + 10} y={ROOM.y + 320} width={10} height={96} fill="#d6d2c9" stroke="#81786f" />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

type InspectorProps = {
  language: Language;
  selectedCamera?: CameraPlan;
  selectedSubject?: SubjectMarker;
  cameras: CameraPlan[];
  onUpdateCamera: (id: string, patch: Partial<CameraPlan>) => void;
  onUpdateSubject: (id: string, patch: Partial<SubjectMarker>) => void;
  onSelect: (selection: Selection) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onOpenShotInfo: () => void;
};

function Inspector({
  language,
  selectedCamera,
  selectedSubject,
  cameras,
  onUpdateCamera,
  onUpdateSubject,
  onSelect,
  onDelete,
  onDuplicate,
  onOpenShotInfo,
}: InspectorProps) {
  const t = copy[language];
  const selectedLabel = selectedCamera ? `${language === "fi" ? "Kamera" : "Camera"} ${selectedCamera.number}` : selectedSubject?.name ?? t.nothing;
  const zoomIsPreset = selectedCamera ? ZOOM_PRESETS.includes(selectedCamera.zoomLevel) : true;

  return (
    <aside className="inspector" aria-label="Properties panel">
      <div className="inspector-header">
        <div className="selected-title">
          {selectedCamera ? <Camera size={25} /> : <UserRound size={25} />}
          <span>
            {t.selected}: {selectedLabel}
          </span>
        </div>
        {(selectedCamera || selectedSubject) && (
          <button className="icon-button" type="button" onClick={() => onSelect(null)} aria-label={t.deselect}>
            <X size={22} />
          </button>
        )}
      </div>

      {selectedCamera ? (
        <div className="property-form">
          <Field label={t.cameraNumber}>
            <input
              type="number"
              min={1}
              value={selectedCamera.number}
              onChange={(event) => onUpdateCamera(selectedCamera.id, { number: Number(event.target.value) || 1 })}
            />
          </Field>
          <Field label={t.cameraName}>
            <input value={selectedCamera.label} onChange={(event) => onUpdateCamera(selectedCamera.id, { label: event.target.value })} />
          </Field>
          <Field label={t.shotSize}>
            <div className="field-inline">
              <select value={selectedCamera.shotType} onChange={(event) => onUpdateCamera(selectedCamera.id, { shotType: event.target.value as ShotType })}>
                {SHOT_SIZES.map((shot) => (
                  <option value={shot.code} key={shot.code}>
                    {shot.code}
                  </option>
                ))}
              </select>
              <button type="button" className="square-action" onClick={onOpenShotInfo} aria-label={t.info} title={t.info}>
                <Info size={18} />
              </button>
            </div>
          </Field>
          <Field label={t.zoom}>
            <div className="zoom-field">
              <select
                value={zoomIsPreset ? selectedCamera.zoomLevel : "custom"}
                onChange={(event) => {
                  const value = event.target.value;
                  onUpdateCamera(selectedCamera.id, { zoomLevel: value === "custom" ? selectedCamera.zoomLevel : value });
                }}
              >
                {ZOOM_PRESETS.map((zoom) => (
                  <option value={zoom} key={zoom}>
                    {zoom}
                  </option>
                ))}
                <option value="custom">{t.custom}</option>
              </select>
              <input
                value={selectedCamera.zoomLevel}
                onChange={(event) => onUpdateCamera(selectedCamera.id, { zoomLevel: event.target.value })}
                list="zoom-presets"
              />
              <datalist id="zoom-presets">
                {ZOOM_PRESETS.map((zoom) => (
                  <option value={zoom} key={zoom} />
                ))}
              </datalist>
            </div>
          </Field>
          <Field label={t.notes}>
            <textarea value={selectedCamera.notes} onChange={(event) => onUpdateCamera(selectedCamera.id, { notes: event.target.value })} />
          </Field>
          <div className="inspector-actions">
            <button type="button" className="secondary-button" onClick={onDuplicate}>
              <Copy size={17} />
              {t.duplicate}
            </button>
            <button type="button" className="danger-button" onClick={onDelete}>
              <Trash2 size={17} />
              {t.delete}
            </button>
          </div>
        </div>
      ) : null}

      {selectedSubject ? (
        <div className="property-form">
          <Field label={t.subjectName}>
            <input value={selectedSubject.name} onChange={(event) => onUpdateSubject(selectedSubject.id, { name: event.target.value })} />
          </Field>
          <Field label={t.role}>
            <input value={selectedSubject.role} onChange={(event) => onUpdateSubject(selectedSubject.id, { role: event.target.value })} />
          </Field>
          <Field label={t.notes}>
            <textarea value={selectedSubject.notes} onChange={(event) => onUpdateSubject(selectedSubject.id, { notes: event.target.value })} />
          </Field>
          <div className="inspector-actions">
            <button type="button" className="danger-button" onClick={onDelete}>
              <Trash2 size={17} />
              {t.delete}
            </button>
          </div>
        </div>
      ) : null}

      {!selectedCamera && !selectedSubject ? (
        <div className="empty-selection">
          <p>{t.nothing}</p>
        </div>
      ) : null}

      <section className="camera-table-section">
        <h2>{t.cameraList}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>{t.label}</th>
                <th>{t.shotSize}</th>
                <th>{t.zoom}</th>
                <th>{t.notes}</th>
              </tr>
            </thead>
            <tbody>
              {cameras
                .slice()
                .sort((a, b) => a.number - b.number)
                .map((camera) => (
                  <tr
                    key={camera.id}
                    className={selectedCamera?.id === camera.id ? "selected-row" : ""}
                    onClick={() => onSelect({ type: "camera", id: camera.id })}
                  >
                    <td>
                      <span className="table-number" style={{ background: colorForCamera(camera) }}>
                        {camera.number}
                      </span>
                    </td>
                    <td>{camera.label}</td>
                    <td>{camera.shotType}</td>
                    <td>{camera.zoomLevel}</td>
                    <td>{camera.notes}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </aside>
  );
}

function ShotInfoModal({ language, onClose }: { language: Language; onClose: () => void }) {
  const t = copy[language];

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section className="shot-modal" role="dialog" aria-modal="true" aria-labelledby="shot-modal-title" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 id="shot-modal-title">{t.shotReference}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t.close}>
            <X size={22} />
          </button>
        </div>
        <div className="shot-grid">
          {SHOT_SIZES.map((shot) => (
            <article className="shot-card" key={shot.code}>
              <img src={shot.image} alt={`${shot.code} ${language === "fi" ? shot.nameFi : shot.nameEn}`} />
              <div>
                <strong>{shot.code}</strong>
                <span>{language === "fi" ? shot.nameFi : shot.nameEn}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function PrintDocument({ plan, image, language }: { plan: StudioPlan; image: string; language: Language }) {
  const t = copy[language];

  return (
    <div className="print-document" aria-hidden="true">
      <h1>{t.studioCameraPlan}</h1>
      {image ? <img src={image} alt="Studio layout export" /> : null}
      <h2>{t.cameraList}</h2>
      <table>
        <thead>
          <tr>
            <th>{t.cameraNumber}</th>
            <th>{t.label}</th>
            <th>{t.shotSize}</th>
            <th>{t.zoom}</th>
            <th>{t.notes}</th>
          </tr>
        </thead>
        <tbody>
          {plan.cameras
            .slice()
            .sort((a, b) => a.number - b.number)
            .map((camera) => (
              <tr key={camera.id}>
                <td>{camera.number}</td>
                <td>{camera.label}</td>
                <td>{camera.shotType}</td>
                <td>{camera.zoomLevel}</td>
                <td>{camera.notes}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [plan, setPlan] = useState<StudioPlan>(() => loadPlan());
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [selection, setSelection] = useState<Selection>({ type: "camera", id: "cam-1" });
  const [showGrid, setShowGrid] = useState(true);
  const [rotatingCameraId, setRotatingCameraId] = useState<string | null>(null);
  const [shotInfoOpen, setShotInfoOpen] = useState(false);
  const [printImage, setPrintImage] = useState("");
  const [stageScale, setStageScale] = useState(1);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);

  const selectedCamera = useMemo(
    () => (selection?.type === "camera" ? plan.cameras.find((camera) => camera.id === selection.id) : undefined),
    [plan.cameras, selection],
  );
  const selectedSubject = useMemo(
    () => (selection?.type === "subject" ? plan.subjects.find((subject) => subject.id === selection.id) : undefined),
    [plan.subjects, selection],
  );
  const t = copy[language];

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  }, [plan]);

  useEffect(() => {
    window.localStorage.setItem(LANGUAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    const node = canvasWrapRef.current;
    if (!node) {
      return;
    }

    const updateScale = () => {
      const nextScale = Math.min(1, (node.clientWidth - 36) / STAGE_WIDTH, (node.clientHeight - 36) / STAGE_HEIGHT);
      setStageScale(Math.max(0.28, nextScale));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const updateCamera = useCallback((id: string, patch: Partial<CameraPlan>) => {
    setPlan((current) => ({
      ...current,
      cameras: current.cameras.map((camera) => (camera.id === id ? { ...camera, ...patch } : camera)),
    }));
  }, []);

  const updateSubject = useCallback((id: string, patch: Partial<SubjectMarker>) => {
    setPlan((current) => ({
      ...current,
      subjects: current.subjects.map((subject) => (subject.id === id ? { ...subject, ...patch } : subject)),
    }));
  }, []);

  const addCamera = useCallback(() => {
    setPlan((current) => {
      const camera = createCamera(nextCameraNumber(current));
      setSelection({ type: "camera", id: camera.id });
      return { ...current, cameras: [...current.cameras, camera] };
    });
  }, []);

  const addSubject = useCallback(() => {
    setPlan((current) => {
      const subject = createSubject(current.subjects.length);
      setSelection({ type: "subject", id: subject.id });
      return { ...current, subjects: [...current.subjects, subject] };
    });
  }, []);

  const deleteSelected = useCallback(() => {
    if (!selection) {
      return;
    }

    setPlan((current) => ({
      ...current,
      cameras: selection.type === "camera" ? current.cameras.filter((camera) => camera.id !== selection.id) : current.cameras,
      subjects: selection.type === "subject" ? current.subjects.filter((subject) => subject.id !== selection.id) : current.subjects,
    }));
    setSelection(null);
  }, [selection]);

  const duplicateSelectedCamera = useCallback(() => {
    if (!selectedCamera) {
      return;
    }

    const duplicate: CameraPlan = {
      ...selectedCamera,
      id: `cam-${crypto.randomUUID()}`,
      number: nextCameraNumber(plan),
      label: `${selectedCamera.label} ${language === "fi" ? "kopio" : "copy"}`,
      x: clamp(selectedCamera.x + 46, ROOM.x + 36, ROOM.x + ROOM.width - 36),
      y: clamp(selectedCamera.y + 46, ROOM.y + 36, ROOM.y + ROOM.height - 36),
    };

    setPlan((current) => ({ ...current, cameras: [...current.cameras, duplicate] }));
    setSelection({ type: "camera", id: duplicate.id });
  }, [language, plan, selectedCamera]);

  const clearPlan = useCallback(() => {
    if (window.confirm(t.clearConfirm)) {
      setPlan(emptyPlan());
      setSelection(null);
    }
  }, [t.clearConfirm]);

  const resetSeed = useCallback(() => {
    const next = seedPlan();
    setPlan(next);
    setSelection({ type: "camera", id: next.cameras[0].id });
  }, []);

  const exportImage = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) {
      return "";
    }

    return stage.toDataURL({ pixelRatio: Math.min(4, 2 / stageScale), mimeType: "image/png" });
  }, [stageScale]);

  const downloadPng = useCallback(() => {
    const dataUrl = exportImage();
    if (!dataUrl) {
      return;
    }

    const link = document.createElement("a");
    link.download = "studio-camera-plan.png";
    link.href = dataUrl;
    link.click();
  }, [exportImage]);

  const printPlan = useCallback(() => {
    const dataUrl = exportImage();
    setPrintImage(dataUrl);
    window.setTimeout(() => window.print(), 120);
  }, [exportImage]);

  const rotateSelected = useCallback(
    (event: KonvaEventObject<MouseEvent | TouchEvent>, cameraId: string) => {
      event.cancelBubble = true;
      setRotatingCameraId(cameraId);
    },
    [],
  );

  const updateRotationFromPointer = useCallback(() => {
    if (!rotatingCameraId) {
      return;
    }

    const stage = stageRef.current;
    const pointer = stage?.getPointerPosition();
    const camera = plan.cameras.find((item) => item.id === rotatingCameraId);

    if (!pointer || !camera) {
      return;
    }

    const logicalPointer = {
      x: pointer.x / stageScale,
      y: pointer.y / stageScale,
    };
    const rotation = Math.round((Math.atan2(logicalPointer.y - camera.y, logicalPointer.x - camera.x) * 180) / Math.PI);
    updateCamera(rotatingCameraId, { rotation });
  }, [plan.cameras, rotatingCameraId, stageScale, updateCamera]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTextInput(document.activeElement)) {
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteSelected();
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") {
        event.preventDefault();
        duplicateSelectedCamera();
      }

      if (event.key === "Escape") {
        setSelection(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteSelected, duplicateSelectedCamera]);

  return (
    <>
      <div className="app-shell">
        <header className="toolbar">
          <div className="brand">
            <Camera size={28} />
            <span>Studio Plan</span>
          </div>
          <div className="toolbar-actions">
            <button type="button" onClick={addCamera}>
              <Camera size={20} />
              {t.addCamera}
            </button>
            <button type="button" onClick={addSubject}>
              <UserRound size={20} />
              {t.addSubject}
            </button>
            <button type="button" className={showGrid ? "active" : ""} onClick={() => setShowGrid((value) => !value)}>
              <Grid3X3 size={20} />
              {t.grid}
            </button>
            <button type="button" onClick={downloadPng}>
              <Download size={20} />
              {t.exportPng}
            </button>
            <button type="button" onClick={printPlan}>
              <Printer size={20} />
              {t.printPdf}
            </button>
            <button type="button" className="danger-toolbar" onClick={clearPlan}>
              <Trash2 size={20} />
              {t.clearPlan}
            </button>
            <button type="button" className="language-toggle" onClick={() => setLanguage((current) => (current === "fi" ? "en" : "fi"))}>
              <Languages size={20} />
              {language === "fi" ? "FI" : "EN"}
            </button>
          </div>
        </header>

        <main className="workspace">
          <section className="canvas-panel" aria-label="Studio plan canvas">
            <div className="canvas-scroll" ref={canvasWrapRef}>
              <Stage
                ref={stageRef}
                width={STAGE_WIDTH * stageScale}
                height={STAGE_HEIGHT * stageScale}
                scaleX={stageScale}
                scaleY={stageScale}
                onMouseMove={updateRotationFromPointer}
                onTouchMove={updateRotationFromPointer}
                onMouseUp={() => setRotatingCameraId(null)}
                onTouchEnd={() => setRotatingCameraId(null)}
                onMouseLeave={() => setRotatingCameraId(null)}
                onClick={(event) => {
                  if (event.target === event.target.getStage()) {
                    setSelection(null);
                  }
                }}
              >
                <Layer>
                  <RoomLayer showGrid={showGrid} />
                  {plan.cameras.map((camera) => (
                    <CameraNode
                      key={camera.id}
                      camera={camera}
                      selected={selectedCamera?.id === camera.id}
                      onSelect={() => setSelection({ type: "camera", id: camera.id })}
                      onMove={(x, y) => updateCamera(camera.id, { x, y })}
                      onRotateStart={(event) => rotateSelected(event, camera.id)}
                    />
                  ))}
                  {plan.subjects.map((subject) => (
                    <SubjectNode
                      key={subject.id}
                      subject={subject}
                      selected={selectedSubject?.id === subject.id}
                      onSelect={() => setSelection({ type: "subject", id: subject.id })}
                      onMove={(x, y) => updateSubject(subject.id, { x, y })}
                    />
                  ))}
                  <Label x={ROOM.x + 16} y={ROOM.y + ROOM.height - 34}>
                    <Tag fill="#ffffff" stroke="#e2e8f0" cornerRadius={4} />
                    <Text text={t.emptyRoom} padding={8} fill="#64748b" fontSize={13} />
                  </Label>
                </Layer>
              </Stage>
            </div>
            <div className="canvas-controls" aria-label="Canvas utilities">
              <button type="button" className="control-button active" aria-label="Select tool">
                <Camera size={18} />
              </button>
              <button type="button" className="control-button" onClick={resetSeed} aria-label="Restore sample plan">
                <RotateCcw size={18} />
              </button>
            </div>
          </section>

          <Inspector
            language={language}
            selectedCamera={selectedCamera}
            selectedSubject={selectedSubject}
            cameras={plan.cameras}
            onUpdateCamera={updateCamera}
            onUpdateSubject={updateSubject}
            onSelect={setSelection}
            onDelete={deleteSelected}
            onDuplicate={duplicateSelectedCamera}
            onOpenShotInfo={() => setShotInfoOpen(true)}
          />
        </main>
      </div>
      {shotInfoOpen ? <ShotInfoModal language={language} onClose={() => setShotInfoOpen(false)} /> : null}
      <PrintDocument plan={plan} image={printImage} language={language} />
    </>
  );
}
