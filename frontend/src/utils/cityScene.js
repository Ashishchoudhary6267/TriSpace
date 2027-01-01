import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color,
  DirectionalLight, Fog, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Raycaster, SRGBColorSpace, Scene, Shape,
  ShapeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';

const COLORS = {
  ground: '#022b21',
  fog: '#1b4a3c',
  empty: '#2b5c46',
  emptyBuilding: '#3c7359',
  lit: '#8a6a3c',
  litBuilding: '#d9b98a',
  hover: '#5d8f76',
  selected: '#d4603f',
  lamp: '#ffc46b',
};

const FLIGHT_MS = 1500;
const RISE_MS = 900;

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 4;
const clamp = (t) => Math.min(1, Math.max(0, t));

// The same area always gets the same buildings
const seededRandom = (text) => {
  let seed = [...text].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) | 0, 7);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const drawTexture = (width, height, draw) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d'));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

const drawWindows = () => drawTexture(64, 96, (ctx) => {
  const random = seededRandom('windows');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 64, 96);
  for (let row = 0; row < 6; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      if (random() < 0.25) continue;
      ctx.fillStyle = random() < 0.5 ? '#ffc46b' : '#ffe0a8';
      ctx.fillRect(column * 16 + 4, row * 16 + 4, 8, 9);
    }
  }
});

const drawGlow = () => drawTexture(64, 64, (ctx) => {
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,196,107,0.75)');
  gradient.addColorStop(1, 'rgba(255,196,107,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
});

const makeHills = () => [
  { z: -24, height: 4.2, color: '#17453a' },
  { z: -33, height: 7.5, color: '#245449' },
  { z: -44, height: 11.5, color: '#3b6a62' },
].map(({ z, height, color }, layer) => {
  const shape = new Shape();
  shape.moveTo(-75, -1);
  for (let x = -75; x <= 75; x += 0.5) {
    const ridge = Math.sin(x * 0.11 + layer * 2) * 0.35 + Math.sin(x * 0.27 + layer * 5) * 0.2 + Math.sin(x * 0.71 + layer) * 0.07;
    shape.lineTo(x, height * (0.78 + ridge));
  }
  shape.lineTo(75, -1);
  const hill = new Mesh(new ShapeGeometry(shape), new MeshBasicMaterial({ color, fog: false }));
  hill.position.z = z;
  return hill;
});

const makeBuildings = (tile) => {
  const random = seededRandom(tile.city + tile.name);
  const isLit = tile.homes.length > 0;
  const columns = tile.width > 1.2 ? 3 : 2;
  const buildings = [];
  for (let c = 0; c < columns; c += 1) {
    for (let r = 0; r < 2; r += 1) {
      if (random() < 0.12 && !isLit) continue;
      const cellWidth = (tile.width - 0.12) / columns;
      const cellDepth = (tile.depth - 0.12) / 2;
      buildings.push({
        x: tile.x + (c - (columns - 1) / 2) * cellWidth,
        z: tile.z + (r - 0.5) * cellDepth,
        width: cellWidth * (0.55 + random() * 0.25),
        depth: cellDepth * (0.55 + random() * 0.25),
        height: isLit ? 0.5 + random() * 0.75 : 0.1 + random() * 0.24,
      });
    }
  }
  return buildings;
};

/**
 * A 3D model of Tricity at dusk. Areas with homes to rent have their lights on.
 *
 * getRegion(size, isCity): the part of the canvas, in pixels, to fill
 * onPick(tile): a tile was clicked
 * getLabels(): Map of key -> element, moved to follow its tile or city each frame
 */
export const createCityScene = ({ container, getRegion, getLabels, onPick, onArrive, still }) => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.className = 'absolute inset-0';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.prepend(renderer.domElement);

  const scene = new Scene();
  scene.fog = new Fog(COLORS.fog, 34, 75);
  const camera = new PerspectiveCamera(32, 1, 0.5, 200);
  const size = { width: 1, height: 1 };

  scene.add(new HemisphereLight('#b5ded6', '#10281f', 1.7));
  const sun = new DirectionalLight('#ffd2ae', 2);
  sun.position.set(-18, 13, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const ground = new Mesh(new PlaneGeometry(200, 120), new MeshLambertMaterial({ color: COLORS.ground }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground, ...makeHills());

  // Sukhna Lake
  const lake = new Mesh(new CircleGeometry(1, 40), new MeshStandardMaterial({ color: '#5f9aa0', roughness: 0.25, metalness: 0.1 }));
  lake.rotation.x = -Math.PI / 2;
  lake.scale.set(2.1, 1.1, 1);
  lake.position.set(5.6, 0, -7.6);
  scene.add(lake);

  const box = new BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const plane = new PlaneGeometry(1, 1);
  plane.rotateX(-Math.PI / 2);
  const windows = drawWindows();
  const glowTexture = drawGlow();
  const tileMaterial = new MeshStandardMaterial({ roughness: 0.9 });
  const dimMaterial = new MeshStandardMaterial({ color: COLORS.emptyBuilding, roughness: 0.9 });
  const wall = new MeshStandardMaterial({ color: COLORS.litBuilding, roughness: 0.8, emissive: '#ffffff', emissiveMap: windows, emissiveIntensity: 1.15 });
  const roof = new MeshStandardMaterial({ color: COLORS.litBuilding, roughness: 0.9 });
  const litMaterial = [wall, wall, roof, roof, wall, wall];
  const glowMaterial = new MeshBasicMaterial({ map: glowTexture, transparent: true, blending: AdditiveBlending, depthWrite: false });

  let tiles = [];
  let meshes = [];
  let builtAt = 0;
  let hovered = null;
  let selection = { city: null, area: null };
  let moving = true; // Tiles are rising or lifting
  let needsFrame = true;

  const matrix = new Matrix4();
  const color = new Color();

  const buildTraffic = () => {
    const routes = [];
    for (const city of new Set(tiles.map((t) => t.city))) {
      const own = tiles.filter((t) => t.city === city);
      // One road along the edge of every row and column
      for (const z of new Set(own.map((t) => t.z))) {
        const row = own.filter((t) => t.z === z);
        routes.push({ along: 'x', at: z + row[0].depth / 2 + 0.09, from: Math.min(...row.map((t) => t.x - t.width / 2)), to: Math.max(...row.map((t) => t.x + t.width / 2)) });
      }
      for (const x of new Set(own.map((t) => t.x))) {
        const column = own.filter((t) => t.x === x);
        routes.push({ along: 'z', at: x + column[0].width / 2 + 0.09, from: Math.min(...column.map((t) => t.z - t.depth / 2)), to: Math.max(...column.map((t) => t.z + t.depth / 2)) });
      }
    }
    const random = seededRandom('traffic');
    const cars = routes.flatMap((route) => [0, 1].map((side) => ({
      ...route, start: random(), speed: (0.5 + random() * 0.5) * (side ? 1 : -1), side,
    })));
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(cars.length * 3), 3));
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(cars.flatMap(({ side }) => (side ? [1, 0.9, 0.7] : [1, 0.35, 0.22]))), 3));
    const points = new Points(geometry, new PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false }));
    points.frustumCulled = false;
    points.userData.cars = cars;
    return points;
  };
  let traffic = null;

  const moveTraffic = (seconds) => {
    if (!traffic) return;
    const position = traffic.geometry.attributes.position;
    traffic.userData.cars.forEach((car, i) => {
      const length = car.to - car.from;
      const distance = (((car.start * length + seconds * car.speed) % length) + length) % length;
      const lane = car.at + (car.side ? 0.03 : -0.03);
      if (car.along === 'x') position.setXYZ(i, car.from + distance, 0.05, lane);
      else position.setXYZ(i, lane, 0.05, car.from + distance);
    });
    position.needsUpdate = true;
  };

  const clearTiles = () => {
    for (const mesh of meshes) {
      scene.remove(mesh);
      mesh.dispose?.();
    }
    if (traffic) {
      scene.remove(traffic);
      traffic.geometry.dispose();
      traffic.material.dispose();
    }
    meshes = [];
  };

  const setTiles = (layout) => {
    const isFirst = tiles.length === 0;
    clearTiles();
    tiles = layout.map((tile) => ({
      ...tile,
      isLit: tile.homes.length > 0,
      buildings: makeBuildings(tile),
      lift: 0,
      delay: still ? 0 : (tile.x + 16) * 22 + (tile.z + 8) * 14,
    }));
    const lit = tiles.filter((t) => t.isLit);
    const dim = tiles.filter((t) => !t.isLit);
    const count = (list) => list.reduce((sum, t) => sum + t.buildings.length, 0);

    const base = new InstancedMesh(box, tileMaterial, tiles.length);
    const dimBuildings = new InstancedMesh(box, dimMaterial, Math.max(1, count(dim)));
    const litBuildings = new InstancedMesh(box, litMaterial, Math.max(1, count(lit)));
    const glow = new InstancedMesh(plane, glowMaterial, Math.max(1, lit.length));
    dimBuildings.count = count(dim);
    litBuildings.count = count(lit);
    glow.count = lit.length;
    // Which tile each instance belongs to, for clicks
    const ownersOf = (list) => list.flatMap((t) => t.buildings.map(() => t));
    base.userData.owners = tiles;
    dimBuildings.userData.owners = ownersOf(dim);
    litBuildings.userData.owners = ownersOf(lit);
    for (const mesh of [base, dimBuildings, litBuildings]) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    meshes = [base, dimBuildings, litBuildings, glow];
    for (const mesh of meshes) mesh.frustumCulled = false;
    traffic = buildTraffic();
    scene.add(...meshes, traffic);

    // Only the first set rises from the ground. Later ones just replace it.
    builtAt = isFirst && !still ? performance.now() : -1e6;
    moving = true;
    needsFrame = true;
  };

  const isSelected = (tile) => tile.city === selection.city && tile.name === selection.area;

  const updateTiles = (now) => {
    const [base, dimBuildings, litBuildings, glow] = meshes;
    let busy = false;
    let dimIndex = 0;
    let litIndex = 0;
    let glowIndex = 0;

    tiles.forEach((tile, i) => {
      const rise = easeOut(clamp((now - builtAt - tile.delay) / RISE_MS));
      const target = isSelected(tile) ? 0.45 : tile === hovered ? 0.16 : 0;
      tile.lift = still || Math.abs(target - tile.lift) < 0.002 ? target : tile.lift + (target - tile.lift) * 0.18;
      if (rise < 1 || tile.lift !== target) busy = true;

      matrix.makeScale(tile.width, 0.07 + tile.lift, tile.depth).setPosition(tile.x, 0, tile.z);
      base.setMatrixAt(i, matrix);
      const shade = isSelected(tile) ? COLORS.selected : tile === hovered ? COLORS.hover : tile.isLit ? COLORS.lit : COLORS.empty;
      base.setColorAt(i, color.set(shade));

      for (const b of tile.buildings) {
        matrix.makeScale(b.width, Math.max(0.001, b.height * rise), b.depth).setPosition(b.x, 0.07 + tile.lift, b.z);
        if (tile.isLit) litBuildings.setMatrixAt(litIndex++, matrix);
        else dimBuildings.setMatrixAt(dimIndex++, matrix);
      }
      if (tile.isLit) {
        const spread = 2.6 * rise;
        matrix.makeScale(tile.width * spread, 1, tile.depth * spread).setPosition(tile.x, 0.09, tile.z);
        glow.setMatrixAt(glowIndex++, matrix);
      }
    });
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    base.instanceColor.needsUpdate = true;
    // Clicks are tested against these
    for (const mesh of [base, dimBuildings, litBuildings]) mesh.computeBoundingSphere();
    renderer.shadowMap.needsUpdate = true;
    moving = busy;
  };

  // ---- Camera ----
  const view = { position: new Vector3(0, 20, 30), target: new Vector3(), shiftX: 0, shiftY: 0 };
  let flight = null;
  const pointer = new Vector2();
  const sway = new Vector2();
  const probe = new Vector3();

  const placeCamera = (v) => {
    camera.position.copy(v.position);
    camera.lookAt(v.target);
    camera.setViewOffset(size.width, size.height, -v.shiftX, -v.shiftY, size.width, size.height);
    camera.updateMatrixWorld();
  };

  // Find the closest view that fits these tiles inside the free part of the canvas
  const frame = (shown, tilt) => {
    const region = getRegion(size, Boolean(selection.city));
    const minX = Math.min(...shown.map((t) => t.x - t.width / 2));
    const maxX = Math.max(...shown.map((t) => t.x + t.width / 2));
    const minZ = Math.min(...shown.map((t) => t.z - t.depth / 2));
    const maxZ = Math.max(...shown.map((t) => t.z + t.depth / 2));
    const target = new Vector3((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    const direction = new Vector3(0, Math.sin(tilt), Math.cos(tilt)).normalize();
    const result = {
      target,
      position: new Vector3(),
      shiftX: (region.left + region.right) / 2 - size.width / 2,
      shiftY: (region.top + region.bottom) / 2 - size.height / 2,
    };
    const corners = [minX, maxX].flatMap((x) => [minZ, maxZ].flatMap((z) => [0, 1].map((y) => new Vector3(x, y, z))));
    let near = 6;
    let far = 120;
    for (let i = 0; i < 18; i += 1) {
      const distance = (near + far) / 2;
      result.position.copy(target).addScaledVector(direction, distance);
      placeCamera(result);
      const fits = corners.every((corner) => {
        probe.copy(corner).project(camera);
        const x = ((probe.x + 1) / 2) * size.width;
        const y = ((1 - probe.y) / 2) * size.height;
        return x >= region.left && x <= region.right && y >= region.top && y <= region.bottom;
      });
      if (fits) far = distance;
      else near = distance;
    }
    result.position.copy(target).addScaledVector(direction, far);
    return result;
  };

  const aim = (animate) => {
    if (tiles.length === 0) return;
    const next = selection.city
      ? frame(tiles.filter((t) => t.city === selection.city), 0.98)
      : frame(tiles, 0.33);
    if (!animate || still) {
      Object.assign(view, next);
      flight = null;
      onArrive();
    } else {
      flight = {
        start: performance.now(),
        from: { ...view, position: view.position.clone(), target: view.target.clone() },
        to: next,
      };
    }
    needsFrame = true;
  };

  const updateCamera = (now) => {
    if (flight) {
      const t = clamp((now - flight.start) / FLIGHT_MS);
      const e = ease(t);
      const { from, to } = flight;
      view.position.lerpVectors(from.position, to.position, e);
      view.position.y += Math.sin(Math.PI * e) * 3;
      view.target.lerpVectors(from.target, to.target, e);
      view.shiftX = from.shiftX + (to.shiftX - from.shiftX) * e;
      view.shiftY = from.shiftY + (to.shiftY - from.shiftY) * e;
      if (t === 1) {
        flight = null;
        onArrive();
      }
    }
    // Drift a little in the overview. A chosen city holds still, so it's easy to tap.
    const drift = selection.city || still ? 0 : 1;
    sway.x += ((pointer.x * 2.2 + Math.sin(now / 5200) * 0.9) * drift - sway.x) * 0.05;
    sway.y += (pointer.y * 1.1 * drift - sway.y) * 0.05;
    if (Math.abs(sway.x) < 0.001) sway.x = 0;
    if (Math.abs(sway.y) < 0.001) sway.y = 0;
    placeCamera({ ...view, position: probe.copy(view.position).add({ x: sway.x, y: sway.y, z: 0 }) });
  };

  // ---- Labels ----
  const anchors = () => {
    const list = tiles.map((t) => [`${t.city}/${t.name}`, t.x, 0.1 + t.lift, t.z + t.depth * (t.isLit ? 0.3 : 0.1)]);
    for (const city of new Set(tiles.map((t) => t.city))) {
      const own = tiles.filter((t) => t.city === city);
      list.push([city, own.reduce((s, t) => s + t.x, 0) / own.length, 1.6, own.reduce((s, t) => s + t.z, 0) / own.length]);
    }
    return list;
  };

  const moveLabels = () => {
    const labels = getLabels();
    for (const [key, x, y, z] of anchors()) {
      const label = labels.get(key);
      if (!label) continue;
      probe.set(x, y, z).project(camera);
      const left = Math.round((probe.x + 1) * 5 * size.width) / 10;
      const top = Math.round((1 - probe.y) * 5 * size.height) / 10;
      const transform = `translate(-50%, -50%) translate(${left}px, ${top}px)`;
      if (label.style.transform !== transform) label.style.transform = transform;
    }
  };

  // ---- Pointer ----
  const raycaster = new Raycaster();
  const findTile = (event) => {
    if (meshes.length === 0) return null;
    const bounds = container.getBoundingClientRect();
    const at = new Vector2(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1
    );
    raycaster.setFromCamera(at, camera);
    const [hit] = raycaster.intersectObjects(meshes.slice(0, 3));
    return hit ? hit.object.userData.owners[hit.instanceId] : null;
  };
  const setHovered = (tile) => {
    if (tile === hovered) return;
    hovered = tile;
    moving = true;
    needsFrame = true;
  };
  const onPointerMove = (event) => {
    const bounds = container.getBoundingClientRect();
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    if (event.pointerType !== 'mouse' || event.target !== renderer.domElement) return;
    const tile = findTile(event);
    const usable = tile && (!selection.city || tile.city === selection.city) ? tile : null;
    setHovered(usable);
    renderer.domElement.style.cursor = usable ? 'pointer' : '';
  };
  const onPointerLeave = () => {
    pointer.set(0, 0);
    setHovered(null);
  };
  const onClick = (event) => {
    const tile = findTile(event);
    if (tile) onPick(tile);
  };
  if (onPick) {
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('click', onClick);
  }

  // ---- Drawing: only while the scene is on screen ----
  let request = 0;
  let onScreen = true;
  const render = (now) => {
    if (tiles.length === 0) return;
    needsFrame = false;
    updateCamera(now);
    if (moving) updateTiles(now);
    if (!still) moveTraffic(now / 1000);
    renderer.render(scene, camera);
    moveLabels();
  };
  const draw = (now) => {
    request = requestAnimationFrame(draw);
    if (!onScreen || (still && !needsFrame && !moving)) return;
    render(now);
  };

  const resize = () => {
    size.width = Math.max(1, container.clientWidth);
    size.height = Math.max(1, container.clientHeight);
    renderer.setSize(size.width, size.height);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
    aim(false);
    render(performance.now()); // Resizing clears the canvas
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    needsFrame = true;
  });
  visibility.observe(container);
  resize();
  moveTraffic(0);
  request = requestAnimationFrame(draw);

  return {
    setTiles: (layout) => {
      setTiles(layout);
      aim(false);
      moveTraffic(0);
    },
    select: (city, area) => {
      const isNewCity = city !== selection.city;
      selection = { city, area };
      hovered = null;
      moving = true;
      if (isNewCity) aim(true);
      needsFrame = true;
    },
    highlight: (key) => setHovered(tiles.find((t) => `${t.city}/${t.name}` === key) || null),
    refreshLabels: () => { needsFrame = true; },
    dispose: () => {
      cancelAnimationFrame(request);
      resizeObserver.disconnect();
      visibility.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      clearTiles();
      scene.traverse((object) => {
        object.geometry?.dispose();
        [object.material].flat().forEach((material) => material?.dispose());
      });
      [box, plane, windows, glowTexture, tileMaterial, dimMaterial, wall, roof, glowMaterial].forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
};
