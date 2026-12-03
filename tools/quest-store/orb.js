// Store art uses the actual 3D companion, not a separate approximation.
import { PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from "three";
import { makeNovaCompanion, THEMES } from "../../docs/app/vr-scene.src.js";

export function companion(size, theme = "Nova") {
  const t = THEMES.find((x) => x.name === theme) || THEMES[0];
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.01, 10);
  camera.position.z = 0.52;
  const model = makeNovaCompanion(t.halo);
  scene.add(model);
  renderer.render(scene, camera);
  const copy = document.createElement("canvas");
  copy.width = copy.height = size;
  copy.getContext("2d").drawImage(renderer.domElement, 0, 0);
  model.geometry.dispose();
  model.material.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return copy;
}
