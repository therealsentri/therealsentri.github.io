/* ---------------- SCROLL UI ---------------- */
(function () {
  const video = document.getElementById("heroVideo");
  const unlock = function () { document.documentElement.classList.remove("hero-locked"); };

  // Hold the page at the hero until the opening film has played through.
  if (video) {
    document.documentElement.classList.add("hero-locked");
    video.addEventListener("ended", unlock);
    video.addEventListener("error", unlock);
    setTimeout(unlock, 20000);
  }
  // Group the real work into disciplines.
  const grid = document.querySelector(".gallery-grid");
  if (grid) {
    const shots = Array.from(grid.querySelectorAll(".shot"));
    const srcOf = function (shot) {
      const img = shot.querySelector("img");
      return img ? decodeURIComponent(img.getAttribute("src")) : "";
    };
    const social = shots.filter(function (s) {
      const n = srcOf(s);
      return n.includes("6.10.58 PM") || n.includes("6.10.57 PM");
    });
    const product = shots.filter(function (s) { return srcOf(s).includes("6.09.41 PM"); });
    const socialSet = new Set(social);
    const productSet = new Set(product);
    const brand = shots.filter(function (s) { return !socialSet.has(s) && !productSet.has(s); });

    const groups = [
      { name: "Brand Identity", items: brand },
      { name: "Social Media Graphics", items: social },
      { name: "Product Design", items: product }
    ];
    grid.innerHTML = "";
    groups.forEach(function (g) {
      const block = document.createElement("div");
      block.className = "gallery-group";
      const title = document.createElement("h3");
      title.className = "gallery-title";
      title.textContent = g.name;
      const row = document.createElement("div");
      row.className = "gallery-row";
      g.items.forEach(function (shot) {
        const cap = shot.querySelector("figcaption");
        if (cap) cap.remove();
        row.appendChild(shot);
      });
      block.appendChild(title);
      block.appendChild(row);
      grid.appendChild(block);
    });
  }

  const projects = document.querySelectorAll(".project, .shot");
  const hero = document.querySelector(".hero");

  const io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 }) : null;
  projects.forEach(function (p) { io ? io.observe(p) : p.classList.add("in"); });

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (video && video.duration && !document.documentElement.classList.contains("hero-locked")) {
      const p = Math.min(1, window.scrollY / (hero.offsetHeight * 1.6));
      video.currentTime = p * Math.max(0, video.duration - 0.05);
      video.style.transform = "scale(" + (1.08 + p * 0.14) + ")";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  if (video) {
    video.addEventListener("loadedmetadata", function () {
      video.playbackRate = 2.4;
      video.play().catch(unlock);
      onScroll();
    });
    video.load();
  }
  onScroll();

  // Contact brief opens the visitor's mail app with everything filled in.
  const form = document.getElementById("briefForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    const v = function (id) { return document.getElementById(id).value.trim(); };
    const subject = "New brand brief — " + v("briefService");
    const body = "Name: " + v("briefName") + "\nPhone: " + v("briefPhone") +
      "\nService: " + v("briefService") + "\n\nBrand brief:\n" + v("briefNote");

    document.getElementById("sendEmail").href =
      "mailto:eniowovictor@gmail.com?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    document.getElementById("sendWhatsapp").href =
      "https://wa.me/2349024804472?text=" + encodeURIComponent(subject + "\n\n" + body);
    document.getElementById("sendInstagram").href = "https://instagram.com/_hedesignz";
    document.getElementById("sendChoices").hidden = false;
  });

  // Draggable logo rail.
  const rail = document.getElementById("logoRail");
  if (rail) {
    let down = false, startX = 0, startScroll = 0;
    rail.addEventListener("pointerdown", function (e) {
      down = true; startX = e.clientX; startScroll = rail.scrollLeft;
      rail.classList.add("dragging"); rail.setPointerCapture(e.pointerId);
    });
    rail.addEventListener("pointermove", function (e) {
      if (down) rail.scrollLeft = startScroll - (e.clientX - startX) * 1.4;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
      rail.addEventListener(ev, function () { down = false; rail.classList.remove("dragging"); });
    });
    rail.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { rail.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });

    // Continuous sliding logo animation, paused while the visitor interacts.
    const slide = function () {
      if (!down && !rail.matches(":hover")) {
        rail.scrollLeft += 0.6;
        if (rail.scrollLeft >= rail.scrollWidth / 2) rail.scrollLeft -= rail.scrollWidth / 2;
      }
      requestAnimationFrame(slide);
    };
    slide();
  }

  // Cut the flat background out of every client logo so the mark sits on black.
  document.querySelectorAll(".logo-card img").forEach(function (img) {
    const strip = function () {
      if (img.dataset.stripped === "1") return;
      img.dataset.stripped = "1";
      try {
        const c = document.createElement("canvas");
        const w = c.width = img.naturalWidth;
        const h = c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, w, h);
        const p = d.data;
        // Which artwork has dark ink on a light background.
        const filename = decodeURIComponent(img.src.split("/").pop());
        const darkOnLight = filename.includes("6.24.30 PM") ||
          filename.endsWith("6.24.33 PM.jpeg") ||
          filename.includes("6.24.33 PM (1)") ||
          filename.endsWith("6.24.35 PM.jpeg");
        for (let i = 0; i < p.length; i += 4) {
          const lum = (p[i] + p[i+1] + p[i+2]) / 3;
          const sat = Math.max(p[i], p[i+1], p[i+2]) - Math.min(p[i], p[i+1], p[i+2]);
          const keep = darkOnLight ? (lum < 215 || sat > 22) : (lum > 145 || sat > 45);
          if (keep) {
            p[i] = 255; p[i+1] = 255; p[i+2] = 255; p[i+3] = 255;
          } else {
            p[i+3] = 0;
          }
        }
        ctx.putImageData(d, 0, 0);

        // Crop away the empty transparent margins so the mark fills the card.
        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (p[(y * w + x) * 4 + 3] > 12) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }
        const pad = 8;
        if (maxX > minX && maxY > minY) {
          const cw = maxX - minX + pad * 2;
          const ch = maxY - minY + pad * 2;
          const cropped = document.createElement("canvas");
          cropped.width = cw;
          cropped.height = ch;
          const cc = cropped.getContext("2d");
          cc.drawImage(c, Math.max(0, minX - pad), Math.max(0, minY - pad), cw, ch, 0, 0, cw, ch);
          img.src = cropped.toDataURL("image/png");
        } else {
          img.src = c.toDataURL("image/png");
        }
        img.classList.add("stripped");
      } catch (e) { /* leave as-is */ }
    };
    img.complete && img.naturalWidth ? strip() : img.addEventListener("load", strip);
  });

  // Magnifying-glass lens over the work.
  const lens = document.getElementById("lens");
  if (lens) {
    let active = null, lx = 0, ly = 0;
    const place = function () {
      if (!active) return;
      lens.style.left = (lx - 85) + "px";
      lens.style.top = (ly - 85) + "px";
      const r = active.getBoundingClientRect();
      const z = 1.8;
      lens.style.backgroundSize = (r.width * z) + "px " + (r.height * z) + "px";
      lens.style.backgroundPosition = (-((lx - r.left) * z - 85)) + "px " + (-((ly - r.top) * z - 85)) + "px";
    };
    document.addEventListener("pointermove", function (e) {
      lx = e.clientX; ly = e.clientY;
      const el = document.elementFromPoint(lx, ly);
      const img = el && el.closest(".shot") ? el.closest(".shot").querySelector("img") : null;
      if (img) {
        if (active !== img) {
          active = img;
          lens.style.backgroundImage = 'url("' + img.src + '")';
          lens.classList.add("on");
        }
        place();
      } else {
        active = null;
        lens.classList.remove("on");
      }
    });
    window.addEventListener("scroll", place, { passive: true });
  }
})();

/* ---------------- 3D GARDEN + MAN ---------------- */
(function () {
  const canvas = document.getElementById("gardenCanvas");
  const section = document.querySelector(".hero");
  if (!canvas || !section || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 2.6, 5.2);
  camera.lookAt(0, 0.9, 0);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const sun = new THREE.DirectionalLight(0xfff3e2, 1.15);
  sun.position.set(3, 6, 4);
  scene.add(sun);

  // Garden ground.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 64),
    new THREE.MeshLambertMaterial({ color: 0x4e8f56 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Real blades of grass.
  const bladeGeo = new THREE.ConeGeometry(0.018, 0.22, 3);
  bladeGeo.translate(0, 0.11, 0);
  const grass = new THREE.InstancedMesh(bladeGeo, new THREE.MeshLambertMaterial({ color: 0x3f8a4c }), 4200);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let seed = 31;
  const rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 4200; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 3.25;
    dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    dummy.rotation.set(0, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.35);
    const s = 0.6 + rnd() * 1.2;
    dummy.scale.set(s, s * (0.7 + rnd() * 0.8), s);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.28 + rnd() * 0.06, 0.45 + rnd() * 0.2, 0.22 + rnd() * 0.18);
    grass.setColorAt(i, color);
  }
  scene.add(grass);

  // Flowers — small, varied and short.
  const flowerMats = [0xff6f91, 0xffd166, 0xf4f1e8, 0xb48cff, 0xff8f5c].map(function (c) {
    return new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
  });
  flowerMats.forEach(function (m, idx) {
    const blooms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), m, 90);
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 0.7 + Math.sqrt(rnd()) * 2.4;
      dummy.position.set(Math.cos(a) * r, 0.12 + rnd() * 0.05, Math.sin(a) * r);
      dummy.rotation.set(0, rnd() * 6.28, 0);
      dummy.scale.setScalar(0.6 + rnd() * 0.9);
      dummy.updateMatrix();
      blooms.setMatrixAt(i, dummy.matrix);
    }
    scene.add(blooms);
  });

  // Realistic human — emerges from the garden on scroll.
  const man = new THREE.Group();
  scene.add(man);
  if (THREE.GLTFLoader) {
    new THREE.GLTFLoader().load("assets/human.glb", function (gltf) {
      const model = gltf.scene;
      const box = new THREE.Box3();
      model.traverse(function (o) { if (o.isMesh) box.union(new THREE.Box3().setFromObject(o)); });
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = 1.75 / Math.max(size.y, size.z, size.x, 0.001);
      model.scale.setScalar(scale);
      const b2 = new THREE.Box3();
      model.traverse(function (o) { if (o.isMesh) b2.union(new THREE.Box3().setFromObject(o)); });
      model.position.y = -b2.min.y;
      model.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      man.add(model);
    });
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  let scrollP = 0;
  function update() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight;
    scrollP = Math.max(0, Math.min(1, -rect.top / Math.max(1, total)));
    man.position.y = -1.5 + scrollP * 1.5;
    man.rotation.y = scrollP * 0.55 - 0.25;
    camera.position.y = 2.6 - scrollP * 0.35;
    camera.lookAt(0, 0.9 + scrollP * 0.15, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(update);
  }
  update();
})();
