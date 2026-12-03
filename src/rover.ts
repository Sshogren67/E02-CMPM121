export {};

const canvas = document.querySelector<HTMLCanvasElement>("#rover-canvas")!;
const ctx = canvas.getContext("2d")!;
const readout = document.querySelector<HTMLParagraphElement>("#rover-readout")!;
let x = 2;
let y = 2;
let headingIndex = 0;

type Command = {
  label: "Forward" | "Right";
  execute: () => void;
};

type DirectionRecord = {
  name: "North" | "East" | "South" | "West";
  xOffset: number;
  yOffset: number;
};

const directions: DirectionRecord[] = [
  { name: "North", xOffset: 0, yOffset: -1 },
  { name: "East", xOffset: 1, yOffset: 0 },
  { name: "South", xOffset: 0, yOffset: 1 },
  { name: "West", xOffset: -1, yOffset: 0 },
];

function drawRover() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#718881";
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 5; column++) {
      ctx.strokeRect(10 + column * 56, 10 + row * 56, 56, 56);
    }
  }
  ctx.save();
  ctx.translate(38 + x * 56, 38 + y * 56);
  ctx.rotate(headingIndex * Math.PI / 2);
  ctx.fillStyle = "#27766b";
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(17, 16);
  ctx.lineTo(-17, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  readout.textContent = `Position: (${x}, ${y}) · Facing: ${
    directions[headingIndex].name
  }`;
}

function moveWithinGrid(position: number, offset: number): number {
  return Math.max(0, Math.min(4, position + offset));
}

function moveForward() {
  const currentDirection = directions[headingIndex];
  x = moveWithinGrid(x, currentDirection.xOffset);
  y = moveWithinGrid(y, currentDirection.yOffset);
  drawRover();
}

function turnRight() {
  headingIndex = (headingIndex + 1) % directions.length;
  drawRover();
}

function invokeCommand(command: Command) {
  command.execute();
}

const forwardCommand: Command = {
  label: "Forward",
  execute: moveForward,
};
const rightCommand: Command = {
  label: "Right",
  execute: turnRight,
};

document.querySelector<HTMLButtonElement>("#rover-forward")!.onclick = () => {
  invokeCommand(forwardCommand);
};
document.querySelector<HTMLButtonElement>("#rover-right")!.onclick = () => {
  invokeCommand(rightCommand);
};
document.querySelector<HTMLButtonElement>("#rover-reset")!.onclick = () => {
  x = 2;
  y = 2;
  headingIndex = 0;
  drawRover();
};
drawRover();
