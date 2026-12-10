import {
  AmbientLight, CircleGeometry, Color, DirectionalLight,
  ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, Scene, Shape, ShapeGeometry, SRGBColorSpace,
  TextureLoader, TorusGeometry, Vector2, WebGLRenderer,
} from 'three';
import { artworkHeight, artworkWidth, getPackBounds } from './products';

const packageColors = {
  dish: '#e6e9f4',
  glass: '#008dda',
  floor: '#d9cd05',
  toilet: '#0635be',
  hand: '#df4c8f',
  finail: '#142250',
  detergent: '#43a124',
};

function thicknessAt(product, y) {
  const height = Math.min(1, Math.max(0, y / 3.22 + .5));
  if (product.id === 'detergent') return .44 + .56 * Math.sin(Math.PI * height);
  const shoulder = Math.min(1, Math.max(0, (height - .73) / .22));
  const heel = .82 + .18 * Math.min(1, height / .1);
  return heel * (1 - .48 * shoulder * shoulder);
}

function createPack(product, label) {
  const { left, top, width, height } = getPackBounds(product.outline);
  const centerX = left + width / 2;
  const centerY = top + height / 2;
  const scale = 3.22 / height;
  const shape = new Shape();

  for (const [index, [x, y]] of product.outline.entries()) {
    const move = index === 0 ? 'moveTo' : 'lineTo';
    shape[move]((x - centerX) * scale, (centerY - y) * scale);
  }
  shape.closePath();

  const depth = product.id === 'detergent' ? .28 : Math.min(.59, width * scale * .44);
  const group = new Group();
  const bodyGeometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: .05, bevelSize: .036, bevelSegments: 5, curveSegments: 1,
  });
  bodyGeometry.translate(0, 0, -depth / 2);
  const bodyPositions = bodyGeometry.getAttribute('position');
  for (let vertex = 0; vertex < bodyPositions.count; vertex++) {
    const y = bodyPositions.getY(vertex);
    bodyPositions.setZ(vertex, bodyPositions.getZ(vertex) * thicknessAt(product, y));
  }
  bodyGeometry.computeVertexNormals();
  const body = new Mesh(
    bodyGeometry,
    new MeshStandardMaterial({ color: packageColors[product.id], roughness: .41, metalness: .025 }),
  );
  group.add(body);

  const front = new ShapeGeometry(shape);
  const positions = front.getAttribute('position');
  const uv = front.getAttribute('uv');
  for (let vertex = 0; vertex < positions.count; vertex++) {
    const x = centerX + positions.getX(vertex) / scale;
    const y = centerY - positions.getY(vertex) / scale;
    uv.setXY(vertex, x / artworkWidth, 1 - y / artworkHeight);
    positions.setZ(vertex, (depth / 2 + .052) * thicknessAt(product, positions.getY(vertex)));
  }

  const face = new Mesh(front, new MeshBasicMaterial({ map: label, toneMapped: false }));
  group.add(face);
  return group;
}

function disposeGroup(group) {
  group.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    node.material.dispose();
  });
}

export async function createStudio(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, .1, 40);
  camera.position.set(0, .62, 8.4);
  camera.lookAt(0, -.34, 0);
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));

  const mainLight = new DirectionalLight('#fff9e8', 2.6);
  mainLight.position.set(-3, 4, 5);
  const rim = new DirectionalLight('#f0f4ff', 1.65);
  rim.position.set(4, 3, -2);
  scene.add(mainLight, rim, new AmbientLight('#fffaf0', .94));

  let label;
  try {
    label = await new TextureLoader().loadAsync('/assets/dveka-range.jpg');
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  label.colorSpace = SRGBColorSpace;
  label.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const pedestal = new Mesh(
    new LatheGeometry(
      [[0, -.11], [1.68, -.11], [1.73, -.083], [1.75, -.04], [1.75, .036], [1.73, .078], [1.69, .11], [1.64, .12], [0, .12]]
        .map(([radius, height]) => new Vector2(radius, height)), 96,
    ),
    new MeshStandardMaterial({ color: '#a8893c', roughness: .39, metalness: .08 }),
  );
  pedestal.position.y = -1.84;
  scene.add(pedestal);
  const footing = new Mesh(
    new LatheGeometry(
      [[0, -.038], [1.68, -.038], [1.73, -.028], [1.75, 0], [1.74, .024], [1.7, .042], [0, .042]]
        .map(([radius, height]) => new Vector2(radius, height)), 96,
    ),
    new MeshStandardMaterial({ color: '#534327', roughness: .59 }),
  );
  footing.position.y = -1.99;
  scene.add(footing);

  const halo = new Mesh(
    new TorusGeometry(2.2, .012, 8, 96),
    new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .39 }),
  );
  halo.position.set(0, -.03, -1.15);
  halo.rotation.set(.18, -.28, -.45);
  halo.scale.set(.94, 1.05, 1);
  scene.add(halo);

  const shadow = new Mesh(
    new CircleGeometry(.86, 48),
    new MeshBasicMaterial({ color: '#29231a', transparent: true, opacity: .23, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(.11, -1.721, -.04);
  shadow.scale.set(1, .47, 1);
  scene.add(shadow);

  let pack;
  let frame = 0;
  let lastDraw = 0;
  const restYaw = .08;
  let targetYaw = restYaw;
  let currentYaw = restYaw;
  let rotating = false;
  let rotationPhase = 0;
  const restingHeight = -.02;
  let currentHeight = restingHeight;
  const targetColor = pedestal.material.color.clone();
  const trimColor = footing.material.color.clone();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function draw(time) {
    frame = 0;
    if (!pack) return;
    const interval = lastDraw ? Math.min(34, time - lastDraw) : 16;
    lastDraw = time;
    const factor = reducedMotion.matches ? 1 : 1 - Math.exp(-interval / 83);
    if (rotating) {
      rotationPhase += interval / 840;
      targetYaw = restYaw + Math.sin(rotationPhase) * .62;
    }
    currentYaw += (targetYaw - currentYaw) * factor;
    currentHeight += (restingHeight - currentHeight) * factor;
    pack.position.y = currentHeight;
    pack.rotation.set(.02, currentYaw, -.055);
    pedestal.material.color.lerp(targetColor, factor);
    footing.material.color.lerp(trimColor, factor);
    renderer.render(scene, camera);
    const color = pedestal.material.color;
    const colorDiff = Math.abs(color.r - targetColor.r) + Math.abs(color.g - targetColor.g) + Math.abs(color.b - targetColor.b);
    const packDiff = Math.abs(targetYaw - currentYaw) + Math.abs(restingHeight - currentHeight);
    if (rotating || colorDiff + packDiff > .003) requestDraw();
    else lastDraw = 0;
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const observer = new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = camera.aspect < .85 ? 9.2 : 8.4;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    requestDraw();
  });
  observer.observe(canvas);

  return {
    setProduct(product, color) {
      if (pack) {
        scene.remove(pack);
        disposeGroup(pack);
      }
      rotationPhase = 0;
      targetYaw = restYaw;
      currentHeight = reducedMotion.matches ? restingHeight : .18;
      currentYaw = reducedMotion.matches ? restYaw : restYaw - .25;
      pack = createPack(product, label);
      pack.position.y = currentHeight;
      scene.add(pack);
      targetColor.set(color);
      trimColor.copy(new Color(color).multiplyScalar(.52));
      requestDraw();
    },
    setAutoRotate(enabled) {
      if (rotating && !enabled) targetYaw = currentYaw;
      rotating = enabled;
      requestDraw();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      disposeGroup(scene);
      label.dispose();
      renderer.dispose();
    },
  };
}
