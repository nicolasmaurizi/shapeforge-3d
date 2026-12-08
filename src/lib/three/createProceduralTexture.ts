import * as THREE from "three";
import { TexturePreset } from "@/domain/entities/MaterialConfiguration";

const TEXTURE_SIZE = 128;

export function createProceduralTexture(preset: TexturePreset): THREE.CanvasTexture | null {
  if (preset === TexturePreset.None || typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;

  if (preset === TexturePreset.Wood) drawWood(context);
  if (preset === TexturePreset.Metal) drawMetal(context);
  if (preset === TexturePreset.Stone) drawStone(context);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.name = `procedural-${preset}`;
  texture.needsUpdate = true;
  return texture;
}

function drawWood(context: CanvasRenderingContext2D) {
  context.fillStyle = "#98633d";
  context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  for (let index = 0; index < 12; index += 1) {
    context.strokeStyle = index % 2 === 0 ? "#c08a5b" : "#6f4026";
    context.globalAlpha = 0.65;
    context.lineWidth = index % 3 === 0 ? 3 : 1;
    context.beginPath();
    context.moveTo(0, index * 12 + 6);
    context.bezierCurveTo(32, index * 12, 92, index * 12 + 12, TEXTURE_SIZE, index * 12 + 4);
    context.stroke();
  }
  context.globalAlpha = 1;
}

function drawMetal(context: CanvasRenderingContext2D) {
  const gradient = context.createLinearGradient(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  gradient.addColorStop(0, "#8f9aa4");
  gradient.addColorStop(0.5, "#d9e0e5");
  gradient.addColorStop(1, "#626d77");
  context.fillStyle = gradient;
  context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  context.strokeStyle = "rgba(255,255,255,0.25)";
  context.lineWidth = 1;
  for (let offset = -TEXTURE_SIZE; offset < TEXTURE_SIZE * 2; offset += 8) {
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset + TEXTURE_SIZE, TEXTURE_SIZE);
    context.stroke();
  }
}

function drawStone(context: CanvasRenderingContext2D) {
  context.fillStyle = "#858b91";
  context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  for (let y = 0; y < TEXTURE_SIZE; y += 8) {
    for (let x = 0; x < TEXTURE_SIZE; x += 8) {
      const value = (x * 17 + y * 31) % 48;
      context.fillStyle = `rgb(${112 + value}, ${118 + value}, ${124 + value})`;
      context.fillRect(x, y, 7, 7);
    }
  }
}
