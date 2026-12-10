import type { Material } from "three";
/** Separate display materials: originals may be shared by several CAD parts. */
export function translucentMaterial(source: Material | Material[]): Material | Material[] {
  const clone = (material: Material) => {
    const result = material.clone();
    result.transparent = true;
    result.opacity = Math.min(material.opacity, 0.22);
    result.depthWrite = false;
    return result;
  };
  return Array.isArray(source) ? source.map(clone) : clone(source);
}
export function disposeMaterial(material: Material | Material[]) {
  (Array.isArray(material) ? material : [material]).forEach((m) => m.dispose());
}
