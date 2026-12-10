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

  const depth = Math.min(.53, width * scale * .39);
  const group = new Group();
  const body = new Mesh(
    new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .038, bevelSize: .032, bevelSegments: 3, curveSegments: 1 }),
    new MeshStandardMaterial({ color: packageColors[product.id], roughness: .37, metalness: .08 }),
  );
  body.position.z = -depth / 2;
  group.add(body);

  const front = new ShapeGeometry(shape);
  const positions = front.getAttribute('position');
  const uv = front.getAttribute('uv');
  for (let vertex = 0; vertex < positions.count; vertex++) {
    const x = centerX + positions.getX(vertex) / scale;
    const y = centerY - positions.getY(vertex) / scale;
    uv.setXY(vertex, x / artworkWidth, 1 - y / artworkHeight);
  }

  const face = new Mesh(front, new MeshBasicMaterial({ map: label, toneMapped: false }));
  face.position.z = depth / 2 + .041;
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
  camera.position.set(0, .72, 8.9);
  camera.lookAt(0, -.18, 0);
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));

  const mainLight = new DirectionalLight('#ffffff', 3.1);
  mainLight.position.set(-3, 4, 5);
  const rim = new DirectionalLight('#b6d5ff', 2.1);
  rim.position.set(4, 3, -2);
  scene.add(mainLight, rim, new AmbientLight('#dce7ff', .72));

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
    new MeshStandardMaterial({ color: '#294ec9', roughness: .29, metalness: .14 }),
  );
  pedestal.position.y = -1.84;
  scene.add(pedestal);
  const footing = new Mesh(
    new LatheGeometry(
      [[0, -.038], [1.68, -.038], [1.73, -.028], [1.75, 0], [1.74, .024], [1.7, .042], [0, .042]]
        .map(([radius, height]) => new Vector2(radius, height)), 96,
    ),
    new MeshStandardMaterial({ color: '#112970', roughness: .52 }),
  );
  footing.position.y = -1.99;
  scene.add(footing);

  const halo = new Mesh(
    new TorusGeometry(2.18, .017, 8, 128),
    new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .64 }),
  );
  halo.position.set(0, -.03, -1.15);
  halo.rotation.set(.18, -.28, -.45);
  halo.scale.set(.94, 1.05, 1);
  scene.add(halo);

  const shadow = new Mesh(
    new CircleGeometry(.86, 48),
    new MeshBasicMaterial({ color: '#071e84', transparent: true, opacity: .23, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(.11, -1.721, -.04);
  shadow.scale.set(1, .47, 1);
  scene.add(shadow);

  let pack;
  let frame = 0;
  let pitch = .02;
  let yaw = .17;
  let currentPitch = pitch;
  let currentYaw = yaw;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function draw() {
    frame = 0;
    if (!pack) return;
    const factor = reducedMotion.matches ? 1 : .28;
    currentPitch += (pitch - currentPitch) * factor;
    currentYaw += (yaw - currentYaw) * factor;
    pack.rotation.set(currentPitch, currentYaw, -.075);
    renderer.render(scene, camera);
    if (Math.abs(pitch - currentPitch) + Math.abs(yaw - currentYaw) > .002) requestDraw();
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const observer = new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = camera.aspect < .97 ? 9.55 : 8.9;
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
        if (!reducedMotion.matches) currentYaw = yaw - .32;
      }
      pack = createPack(product, label);
      pack.position.y = -.02;
      scene.add(pack);
      pedestal.material.color.set(color);
      footing.material.color.copy(new Color(color).multiplyScalar(.55));
      requestDraw();
    },
    orient(nextPitch, nextYaw) {
      pitch = nextPitch;
      yaw = nextYaw;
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
