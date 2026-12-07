/* Offline brand rendering. The compiler supplies only local, closed SVG outlines. */
window.GalaxyBrand = (function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const NUMBER = "[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?";
  const MOVE = new RegExp("^([Mm])\\s*(" + NUMBER + ")\\s*,?\\s*(" + NUMBER + ")");

  function svg(tag, attributes) {
    const node = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  function splitContours(path) {
    let previousX = 0, previousY = 0;
    return (path.match(/[Mm][^Mm]*/g) || []).map(function (contour) {
      const first = MOVE.exec(contour);
      if (!first || !/[Zz]\s*$/.test(contour)) throw Error("Brand outlines must have closed contours");
      const relative = first[1] === "m";
      const x = Number(first[2]) + (relative ? previousX : 0);
      const y = Number(first[3]) + (relative ? previousY : 0);
      let remainder = contour.slice(first[0].length).replace(/^[\s,]+/, "");
      if (relative && /^[+\-.0-9]/.test(remainder)) remainder = "l " + remainder;
      previousX = x;
      previousY = y;
      return "M " + x + " " + y + " " + remainder;
    });
  }

  function boundsOf(nodes) {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const node of nodes) {
      const box = node.getBBox();
      left = Math.min(left, box.x);
      right = Math.max(right, box.x + box.width);
      top = Math.min(top, box.y);
      bottom = Math.max(bottom, box.y + box.height);
    }
    if (!(right > left && bottom > top) || !Number.isFinite(left + right + top + bottom)) {
      throw Error("Brand outline has no drawable area");
    }
    return [left, top, right - left, bottom - top];
  }

  function inside(point, polygon) {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i], b = polygon[j];
      if ((a.y > point.y) !== (b.y > point.y) &&
          point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) hit = !hit;
    }
    return hit;
  }

  function sampleContour(node, scale) {
    const length = node.getTotalLength();
    if (!Number.isFinite(length) || length <= 0) return [];
    const steps = Math.max(24, Math.min(1200, Math.ceil(270 * length / scale)));
    const points = Array.from({ length: steps }, (_, index) => node.getPointAtLength(length * index / steps));
    return points.filter(function (p, i) {
      const a = points[(i + steps - 1) % steps], b = points[(i + 1) % steps];
      const cross = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
      return Math.abs(cross) > (scale / steps) ** 2 * 0.001;
    });
  }

  function groupContours(paths, scale) {
    return paths.flatMap(function (nodes) {
      const contours = nodes.map(function (node) {
        const points = sampleContour(node, scale);
        const area = Math.abs(points.reduce(function (sum, p, i) {
          const next = points[(i + 1) % points.length];
          return sum + p.x * next.y - next.x * p.y;
        }, 0));
        return { points, area, parent: null };
      }).filter(c => c.points.length >= 3 && c.area > 0);
      contours.sort((a, b) => a.area - b.area);
      for (const [i, contour] of contours.entries()) {
        contour.parent = contours.slice(i + 1).find(parent => inside(contour.points[0], parent.points)) || null;
      }
      for (const contour of contours.slice().reverse()) contour.depth = contour.parent ? contour.parent.depth + 1 : 0;
      return contours.filter(c => c.depth % 2 === 0).map(c => ({
        outline: c.points,
        holes: contours.filter(inner => inner.parent === c).map(inner => inner.points),
      }));
    });
  }

  function measure(paths) {
    const probe = svg("svg", { "aria-hidden": "true" });
    probe.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none";
    document.body.appendChild(probe);
    try {
      const groups = paths.map(path => splitContours(path).map(d => probe.appendChild(svg("path", { d }))));
      const bounds = boundsOf(groups.flat());
      return { bounds, shapes: groupContours(groups, Math.max(bounds[2], bounds[3])) };
    } finally {
      probe.remove();
    }
  }

  function setupRenderer(canvas, color, outline, aspect) {
    const three = window.THREE;
    const [left, top, width, height] = outline.bounds;
    const scale = 3.6 / Math.max(width, height * aspect);
    const toVectors = points => points.map(p => new three.Vector2((p.x - left - width / 2) * scale, (top + height / 2 - p.y) * scale));
    const brandColor = new three.Color(color);
    const materialFace = new three.MeshPhysicalMaterial({
      color: brandColor, roughness: 0.29, metalness: 0.10, clearcoat: 0.8, clearcoatRoughness: 0.24,
    });
    const materialSide = new three.MeshPhysicalMaterial({
      color: brandColor.clone().multiplyScalar(0.60), roughness: 0.37, metalness: 0.24, clearcoat: 0.7,
    });
    const group = new three.Group();
    const disposeMeshes = function () {
      group.children.forEach(mesh => mesh.geometry.dispose());
      materialFace.dispose();
      materialSide.dispose();
    };
    try {
      for (const part of outline.shapes) {
        const shape = new three.Shape(toVectors(part.outline));
        shape.holes = part.holes.map(hole => new three.Path(toVectors(hole)));
        const geometry = new three.ExtrudeGeometry(shape, {
          depth: 0.32, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.034, bevelSegments: 3,
        });
        geometry.translate(0, 0, -0.16);
        group.add(new three.Mesh(geometry, [materialFace, materialSide]));
      }
      const renderer = new three.WebGLRenderer({ canvas, antialias: true, alpha: true });
      try {
        renderer.setPixelRatio(1);
        renderer.setSize(1024, Math.round(1024 / aspect), false);
        renderer.setClearColor(0x000000, 0);
        renderer.outputEncoding = three.sRGBEncoding;
        const scene = new three.Scene();
        let envTarget = null;
        if (typeof three.PMREMGenerator === "function") {
          try {
            const pmrem = new three.PMREMGenerator(renderer);
            const studio = new three.Scene();
            const panels = [
              [0xfff8f0, 2.2, [0, 6, 4], [Math.PI * 0.35, 0, 0], [8, 3]],
              [0x9fd8ff, 1.3, [-6, 1, 3], [0, Math.PI * 0.4, 0], [5, 6]],
              [0xffffff, 1.7, [5, 2, -4], [0, -Math.PI * 0.65, 0], [5, 5]],
              [brandColor.getHex(), 1.1, [0, -5, 2], [-Math.PI * 0.45, 0, 0], [9, 4]],
              [0xdbeafe, 0.9, [0, 3, -6], [0, 0, 0], [7, 4]],
            ];
            panels.forEach(([hex, intensity, pos, rot, [pw, ph]]) => {
              const cardMesh = new three.Mesh(
                new three.PlaneGeometry(pw, ph),
                new three.MeshBasicMaterial({ color: new three.Color(hex).multiplyScalar(intensity), side: three.DoubleSide }),
              );
              cardMesh.position.set(pos[0], pos[1], pos[2]);
              cardMesh.rotation.set(rot[0], rot[1], rot[2]);
              studio.add(cardMesh);
            });
            envTarget = pmrem.fromScene(studio, 0.04);
            scene.environment = envTarget.texture;
            studio.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
            pmrem.dispose();
          } catch (_) {
            envTarget = null;
          }
        }
        const camera = new three.PerspectiveCamera(27, aspect, 0.1, 40);
        camera.position.z = 4.6 / (2 * Math.tan(Math.PI * 27 / 360) * aspect);
        const key = new three.DirectionalLight(0xfff7ee, 1.2);
        key.position.set(2.3, 5, 5);
        const fill = new three.DirectionalLight(0xaedfff, 0.65);
        fill.position.set(-3, 0, 3.8);
        const rim = new three.DirectionalLight(0xffffff, 1.05);
        rim.position.set(-2, 3, -4);
        scene.add(group, key, fill, rim, new three.AmbientLight(0xffffff, 0.50));
        return {
          meshes: group.children.length,
          render: function ({ time, pointerX, pointerY, still }) {
            const yaw = still ? 0.12 : 0.15 + Math.sin(time * 0.47) * 0.35 + pointerX * 0.30;
            const pitch = still ? -0.12 : -0.12 + Math.cos(time * 0.38) * 0.055 + pointerY * 0.22;
            group.rotation.y += (yaw - group.rotation.y) * (still ? 1 : 0.13);
            group.rotation.x += (pitch - group.rotation.x) * (still ? 1 : 0.13);
            renderer.render(scene, camera);
          },
          dispose: function () { if (envTarget) envTarget.dispose(); renderer.dispose(); disposeMeshes(); },
        };
      } catch (error) {
        renderer.dispose();
        throw error;
      }
    } catch (error) {
      disposeMeshes();
      throw error;
    }
  }

  function mount(canvas, brand) {
    const blank = { mode: "flat", render: function () {}, dispose: function () {} };
    if (!canvas || !brand || !Array.isArray(brand.paths) || !brand.paths.length) {
      if (canvas) canvas.dataset.galaxyBrandMode = "none";
      return blank;
    }

    const label = brand.label || "Brand";
    const color = /^#[0-9a-f]{6}$/i.test(brand.color) ? brand.color : "#2dd48f";
    let outline;
    try {
      outline = measure(brand.paths);
    } catch (error) {
      if (Array.isArray(brand.viewBox) && brand.viewBox.length === 4 && brand.viewBox.every(Number.isFinite) &&
          brand.viewBox[2] > 0 && brand.viewBox[3] > 0) outline = { bounds: brand.viewBox, shapes: [] };
      else {
        canvas.dataset.galaxyBrandMode = "none";
        console.warn("Brand geometry unavailable:", error.message);
        return blank;
      }
    }

    function mixHex(hex, mul, add) {
      const n = parseInt(hex.slice(1), 16);
      const ch = (shift) => Math.max(0, Math.min(255, Math.round(((n >> shift) & 255) * mul + add)));
      return "rgb(" + ch(16) + "," + ch(8) + "," + ch(0) + ")";
    }

    const [left, top, width, height] = outline.bounds;
    const aspect = Math.max(1.3, Math.min(3.6, 0.92 * width / height));
    const viewWidth = Math.max(width, height * aspect) * 4.85 / 3.6;
    const viewHeight = viewWidth / aspect;
    const box = [left + (width - viewWidth) / 2, top + (height - viewHeight) / 2, viewWidth, viewHeight];
    const fallback = svg("svg", { viewBox: box.join(" "), role: "img", "aria-label": label, "data-galaxy-brand-fallback": "" });
    fallback.style.cssText = "position:absolute;left:0;top:0;z-index:1;pointer-events:none;opacity:0;transform-origin:50% 52%";

    const gradId = "cv-brand-top-" + Math.random().toString(36).slice(2, 8);
    const defs = svg("defs", {});
    const lin = svg("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0.18", y2: "1" });
    lin.appendChild(svg("stop", { offset: "0%", "stop-color": mixHex(color, 1.0, 68) }));
    lin.appendChild(svg("stop", { offset: "46%", "stop-color": color }));
    lin.appendChild(svg("stop", { offset: "100%", "stop-color": mixHex(color, 0.80, 0) }));
    defs.appendChild(lin);
    fallback.appendChild(defs);

    const depthUnit = Math.max(width, height) * 0.0021;
    const slices = 22;
    // Ambient floor shadow
    const shadowGrp = svg("g", { transform: "translate(" + (depthUnit * 2).toFixed(2) + "," + (depthUnit * (slices + 8)).toFixed(2) + ")", opacity: "0.38" });
    brand.paths.forEach(d => shadowGrp.appendChild(svg("path", { d, fill: "#020806", "fill-rule": "evenodd" })));
    fallback.appendChild(shadowGrp);

    // 3D extruded side walls
    for (let s = slices; s >= 1; s--) {
      const t = 1 - s / slices;
      const wallColor = mixHex(color, 0.28 + 0.42 * t, 0);
      const dx = (-s * 0.24 * depthUnit).toFixed(2);
      const dy = (s * 1.02 * depthUnit).toFixed(2);
      const g = svg("g", { transform: "translate(" + dx + "," + dy + ")" });
      brand.paths.forEach(d => g.appendChild(svg("path", { d, fill: wallColor, "fill-rule": "evenodd" })));
      fallback.appendChild(g);
    }

    // Bevel specular rim + studio-lit top face
    const rimGrp = svg("g", { transform: "translate(" + (0.28 * depthUnit).toFixed(2) + "," + (-0.65 * depthUnit).toFixed(2) + ")" });
    brand.paths.forEach(d => rimGrp.appendChild(svg("path", { d, fill: mixHex(color, 1.0, 92), "fill-rule": "evenodd" })));
    fallback.appendChild(rimGrp);

    const topGrp = svg("g", {});
    brand.paths.forEach(d => topGrp.appendChild(svg("path", {
      d,
      fill: "url(#" + gradId + ")",
      stroke: mixHex(color, 1.0, 74),
      "stroke-width": (depthUnit * 0.48).toFixed(2),
      "stroke-linejoin": "round",
      "fill-rule": "evenodd",
    })));
    fallback.appendChild(topGrp);

    canvas.after(fallback);
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", label);
    let renderer = null;
    if (window.THREE && outline.shapes.length) {
      try { renderer = setupRenderer(canvas, color, outline, aspect); }
      catch (error) { console.info("WebGL brand unavailable; using its SVG outline."); }
    }
    canvas.dataset.galaxyBrandLabel = label;
    canvas.dataset.galaxyBrandMeshes = String(renderer ? renderer.meshes : 0);

    let mode, lastFrame;
    const prefersStill = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    function position(node, frame) {
      const heightPx = frame.width / aspect;
      node.style.width = frame.width + "px";
      node.style.height = heightPx + "px";
      const tilt = node === fallback ? " perspective(920px) rotateX(21deg) rotateY(-5deg)" : "";
      node.style.transform = "translate(" + (frame.x - frame.width / 2) + "px," + (frame.y - heightPx / 2) + "px)" + tilt;
      node.style.opacity = frame.opacity;
    }

    function setMode(next) {
      mode = next;
      canvas.dataset.galaxyBrandMode = mode;
      canvas.style.display = mode === "webgl" ? "" : "none";
      fallback.style.display = mode === "flat" ? "" : "none";
      if (lastFrame) position(mode === "webgl" ? canvas : fallback, lastFrame);
    }

    function onLoss(event) { event.preventDefault(); setMode("flat"); }
    function onRestore() { if (renderer) setMode("webgl"); }
    canvas.addEventListener("webglcontextlost", onLoss);
    canvas.addEventListener("webglcontextrestored", onRestore);
    setMode(renderer ? "webgl" : "flat");
    return {
      get mode() { return mode; },
      render: function (frame) {
        lastFrame = frame;
        position(mode === "webgl" ? canvas : fallback, frame);
        if (mode === "flat" || frame.opacity <= 0.01) return;
        try {
          renderer.render({
            time: frame.time || 0, pointerX: frame.pointerX || 0, pointerY: frame.pointerY || 0,
            still: Boolean(prefersStill && prefersStill.matches),
          });
        } catch (error) {
          setMode("flat");
        }
      },
      dispose: function () {
        canvas.removeEventListener("webglcontextlost", onLoss);
        canvas.removeEventListener("webglcontextrestored", onRestore);
        fallback.remove();
        if (renderer) renderer.dispose();
      },
    };
  }

  return { mount };
})();
