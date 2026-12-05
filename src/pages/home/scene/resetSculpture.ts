import {
  BufferGeometry,
  Color,
  ExtrudeGeometry,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshStandardMaterial,
  Shape,
  Vector3,
} from 'three';

const radians = (degrees: number) => (degrees * Math.PI) / 180;

function arrowProfile() {
  const shape = new Shape();
  const start = radians(174);
  const end = radians(431);
  const outer = 1.36;
  const inner = 0.93;
  const mid = (inner + outer) / 2;
  const normalX = Math.cos(end);
  const normalY = Math.sin(end);

  const corner = (radius: number, forward: number) => {
    shape.lineTo(
      normalX * radius - normalY * forward,
      normalY * radius + normalX * forward,
    );
  };

  shape.moveTo(outer * Math.cos(start), outer * Math.sin(start));
  shape.absarc(0, 0, outer, start, end, false);
  corner(outer, 0.07);
  corner(mid + 0.42, 0.07);
  corner(mid, 0.65);
  corner(mid - 0.42, 0.07);
  corner(inner, 0.07);
  shape.absarc(0, 0, inner, end, start, true);
  shape.closePath();
  return shape;
}

function arcLine(
  radius: number,
  depth: number,
  from: number,
  to: number,
  steps: number,
) {
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const angle = radians(from + ((to - from) * index) / steps);
    return new Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      depth,
    );
  });
  return new BufferGeometry().setFromPoints(points);
}

export function createResetSculpture(navy: string, light: boolean) {
  const group = new Group();
  const blue = new Color(navy);
  const polished = new MeshStandardMaterial({
    color: blue.clone().lerp(new Color('#8e9dc7'), 0.27),
    metalness: 0.22,
    roughness: 0.41,
  });
  const edge = new MeshStandardMaterial({
    color: blue.clone().lerp(new Color('#6074b0'), 0.19),
    metalness: 0.32,
    roughness: 0.48,
  });
  const bodyGeometry = new ExtrudeGeometry(arrowProfile(), {
    depth: 0.32,
    bevelThickness: 0.062,
    bevelSize: 0.046,
    bevelSegments: light ? 2 : 3,
    curveSegments: light ? 16 : 32,
  });
  const body = new Mesh(bodyGeometry, [polished, edge]);
  body.position.z = -0.16;
  group.add(body);

  const guide = new LineBasicMaterial({
    color: new Color('#8597c8'),
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const outerLine = arcLine(1.62, -0.41, 165, 442, light ? 32 : 64);
  const guideGeometries = [outerLine];
  group.add(new Line(outerLine, guide));

  if (!light) {
    const innerLine = arcLine(0.74, -0.49, 188, 395, 40);
    const seam = new BufferGeometry().setFromPoints([
      new Vector3(-1.82, -0.94, -0.52),
      new Vector3(-1.46, -0.94, -0.52),
      new Vector3(1.47, 0.86, -0.52),
      new Vector3(1.78, 0.86, -0.52),
    ]);
    guideGeometries.push(innerLine, seam);
    group.add(new Line(innerLine, guide), new Line(seam, guide));
  }

  return {
    group,
    dispose() {
      bodyGeometry.dispose();
      polished.dispose();
      edge.dispose();
      guide.dispose();
      guideGeometries.forEach((geometry) => geometry.dispose());
    },
  };
}
