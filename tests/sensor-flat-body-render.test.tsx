import { describe, expect, test } from "bun:test";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { applyProps } from "@react-three/fiber";
import { Box3, ExtrudeGeometry, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { Body } from "../src/components/standex/workshop/scene";
import { sensorById } from "../src/lib/standex/sensor-catalog";

// Resolve the shared body inside a React render so its hooks run normally.
// Apply its actual JSX props through R3F: a DOM snapshot would accept data-*
// attributes and miss the crash that happens on a Three.js object.
function bodyMesh(id: string, xray: boolean) {
  let tree: ReactElement<{ children: ReactNode }>;
  function Probe() {
    const body = Body({ model: sensorById(id), xray, showCable: false });
    tree = body.type(body.props);
    return null;
  }
  renderToStaticMarkup(<Probe />);
  const mesh = Children.toArray(tree!.props.children)[0];
  if (!isValidElement<{ children: ReactNode }>(mesh) || mesh.type !== "mesh") {
    throw new Error("Expected the sensor housing mesh");
  }
  return mesh;
}

describe("one-flat sensor bodies in the shared 3D renderer", () => {
  for (const id of ["MK18", "MK20_1", "MK20_2"]) {
    for (const xray of [false, true]) {
      test(`${id} ${xray ? "transparent" : "opaque"} mounts without invalid Three props`, () => {
        const element = bodyMesh(id, xray);
        const mesh = new Mesh();
        expect(() => applyProps(mesh, element.props)).not.toThrow();
        expect(() => applyProps(mesh, bodyMesh(id, !xray).props)).not.toThrow();
        const [geometry, material] = Children.toArray(element.props.children);
        if (
          !isValidElement<{ args: ConstructorParameters<typeof ExtrudeGeometry> }>(geometry) ||
          !isValidElement<Record<string, unknown>>(material)
        )
          throw new Error("Expected housing geometry and material");
        mesh.geometry = new ExtrudeGeometry(...geometry.props.args);
        mesh.material = new MeshStandardMaterial();
        applyProps(mesh.material, material.props);
        mesh.updateMatrixWorld(true);
        const size = new Box3().setFromObject(mesh).getSize(new Vector3());
        sensorById(id).body.forEach((dimension, axis) => {
          // The circular profile is faceted; allow 0.005 mm tessellation error.
          expect(size.getComponent(axis)).toBeCloseTo(dimension, 2);
        });
        expect(mesh.material.opacity).toBe(xray ? 0.25 : 1);
        expect(mesh.material.depthWrite).toBe(!xray);
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
    }
  }

  test("changing sensors and opacity applies safely to an existing mesh", () => {
    const mesh = new Mesh();
    for (const id of ["MK14", "MK18", "MK20_1", "MK20_2", "MK14", "MK18"]) {
      for (const xray of [false, true, false]) {
        expect(() => applyProps(mesh, bodyMesh(id, xray).props)).not.toThrow();
      }
    }
    mesh.geometry.dispose();
    (mesh.material as MeshStandardMaterial).dispose();
  });
});
