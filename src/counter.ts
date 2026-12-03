export {};

const canvas = document.querySelector<HTMLCanvasElement>("#counter-canvas")!;
const ctx = canvas.getContext("2d")!;
const readout = document.querySelector<HTMLParagraphElement>(
  "#counter-readout",
)!;
const host = document.querySelector<HTMLDivElement>("#counter-panel-host")!;
const diagnostic = document.querySelector<HTMLParagraphElement>(
  "#counter-diagnostic",
)!;
const SHIELD_CAPACITY = 10;
let currentCharge = 0;
let panelUpdates = 0;

type ShieldSnapshot = {
  currentCharge: number;
  capacity: number;
  missingCharge: number;
};

type ShieldInspector = {
  panel: HTMLParagraphElement;
  listener: EventListener;
};

class ShieldChangeEvent extends Event {
  constructor(readonly snapshot: ShieldSnapshot) {
    super("shieldchange");
  }
}

const shieldChanges = new EventTarget();
let inspector: ShieldInspector | null = null;

function createShieldSnapshot(currentCharge: number): ShieldSnapshot {
  return {
    currentCharge,
    capacity: SHIELD_CAPACITY,
    missingCharge: SHIELD_CAPACITY - currentCharge,
  };
}

function getShieldSnapshot(event: Event): ShieldSnapshot {
  if (!(event instanceof ShieldChangeEvent)) {
    throw new TypeError("Unexpected event dispatched for shield changes.");
  }
  return event.snapshot;
}

function drawMeter(snapshot: ShieldSnapshot) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < snapshot.capacity; i++) {
    ctx.fillStyle = i < snapshot.currentCharge ? "#27766b" : "#c9d2c9";
    ctx.fillRect(12 + i * 28, 24, 24, 48);
  }
  ctx.fillStyle = "#233e43";
  ctx.font = "16px system-ui";
  ctx.fillText(
    `${snapshot.currentCharge} / ${snapshot.capacity} shield`,
    12,
    100,
  );
  readout.textContent =
    `Shield charge: ${snapshot.currentCharge} / ${snapshot.capacity}`;
}

shieldChanges.addEventListener("shieldchange", (event) => {
  drawMeter(getShieldSnapshot(event));
});

function renderStats(panel: HTMLParagraphElement, snapshot: ShieldSnapshot) {
  panel.textContent =
    `Shield charge: ${snapshot.currentCharge} · Missing charge: ${snapshot.missingCharge}`;
}

function setCharge(nextCharge: number) {
  const bounded = Math.max(0, Math.min(SHIELD_CAPACITY, nextCharge));
  if (bounded === currentCharge) return;
  currentCharge = bounded;
  const snapshot = createShieldSnapshot(currentCharge);
  shieldChanges.dispatchEvent(new ShieldChangeEvent(snapshot));
}

document.querySelector<HTMLButtonElement>("#counter-less")!.onclick = () => {
  setCharge(currentCharge - 1);
};
document.querySelector<HTMLButtonElement>("#counter-more")!.onclick = () => {
  setCharge(currentCharge + 1);
};
document.querySelector<HTMLButtonElement>("#counter-reset")!.onclick = () => {
  setCharge(0);
};
document.querySelector<HTMLButtonElement>("#counter-open")!.onclick = () => {
  if (inspector) return;
  const panel = document.createElement("p");
  const listener: EventListener = (event) => {
    const snapshot = getShieldSnapshot(event);
    panelUpdates++;
    diagnostic.textContent = `Inspector deliveries: ${panelUpdates}`;
    renderStats(panel, snapshot);
  };
  renderStats(panel, createShieldSnapshot(currentCharge));
  host.append(panel);
  inspector = { panel, listener };
  shieldChanges.addEventListener("shieldchange", listener);
};
document.querySelector<HTMLButtonElement>("#counter-close")!.onclick = () => {
  if (!inspector) return;
  shieldChanges.removeEventListener("shieldchange", inspector.listener);
  inspector.panel.remove();
  inspector = null;
};
shieldChanges.dispatchEvent(
  new ShieldChangeEvent(createShieldSnapshot(currentCharge)),
);
