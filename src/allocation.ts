export {};

const canvas = document.querySelector<HTMLCanvasElement>("#allocation-canvas")!;
const ctx = canvas.getContext("2d")!;
const readout = document.querySelector<HTMLParagraphElement>(
  "#allocation-readout",
)!;
let assignedProducers = 2;

type ShiftResults = {
  assignedProducers: number;
  production: number;
  consumption: number;
  balance: number;
};

type AllocationDisplayRecord = {
  label: string;
  value: number;
  barColor: string;
};

function calculateShiftResults(assignedProducers: number): ShiftResults {
  const production = calculateSuppliesProduced(assignedProducers);
  const consumption = calculateConsumption();
  return {
    assignedProducers,
    production,
    consumption,
    balance: calculateBalance(production, consumption),
  };
}

function renderAllocationCanvas(results: ShiftResults) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < results.assignedProducers ? "#27766b" : "#c9d2c9";
    ctx.fillRect(18 + i * 45, 16, 36, 36);
    ctx.fillStyle = i < results.assignedProducers ? "#ffffff" : "#233e43";
    ctx.font = "16px system-ui";
    ctx.fillText(String(i + 1), 31 + i * 45, 40);
  }
  ctx.fillStyle = "#233e43";
  ctx.font = "14px system-ui";
  ctx.fillText(`Producers: ${results.assignedProducers} / 6`, 18, 76);

  const displayRecords: AllocationDisplayRecord[] = [
    { label: "Production", value: results.production, barColor: "#27766b" },
    { label: "Consumption", value: results.consumption, barColor: "#a44d23" },
  ];
  for (const [index, record] of displayRecords.entries()) {
    const rowY = 102 + index * 52;
    ctx.fillStyle = "#233e43";
    ctx.fillText(`${record.label}: ${record.value}`, 18, rowY);
    ctx.fillStyle = record.barColor;
    ctx.fillRect(18, rowY + 8, record.value * 14, 20);
  }
}

function renderShiftReadout(results: ShiftResults) {
  readout.textContent =
    `Assigned: ${results.assignedProducers}/6 · Production: ${results.production} · Consumption: ${results.consumption} · Balance: ${
      results.balance > 0 ? "+" : ""
    }${results.balance}`;
}

function updateDisplay() {
  const results = calculateShiftResults(assignedProducers);
  renderAllocationCanvas(results);
  renderShiftReadout(results);
}

function calculateSuppliesProduced(assignedProducers: number) {
  return assignedProducers * 3;
}

function calculateConsumption() {
  return 6;
}
function calculateBalance(production: number, consumption: number) {
  return production - consumption;
}

document.querySelector<HTMLButtonElement>("#allocation-less")!.onclick = () => {
  assignedProducers = Math.max(0, assignedProducers - 1);
  updateDisplay();
};
document.querySelector<HTMLButtonElement>("#allocation-more")!.onclick = () => {
  assignedProducers = Math.min(6, assignedProducers + 1);
  updateDisplay();
};
document.querySelector<HTMLButtonElement>("#allocation-reset")!.onclick =
  () => {
    assignedProducers = 2;
    updateDisplay();
  };
updateDisplay();
