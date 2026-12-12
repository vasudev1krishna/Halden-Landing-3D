import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const GLAZES = [
  { name: "Celadon", color: 0x5e9c8f },
  { name: "Cobalt", color: 0x2d4ba0 },
  { name: "Ash", color: 0xc9c5bd },
  { name: "Mustard", color: 0xd9a21b },
];

// One value per section (5 sections). Scroll position interpolates between them.
const KF = {
  explode: [0, 1, 1, 0.35, 0],
  rotY: [0.4, 1.4, 2.6, 3.8, 5.2],
  groupX: [1, -1, 1, -1, 1],
  lookY: [-0.45, 2.3, -2, -0.6, -0.45],
  camZ: [9, 6.5, 6.5, 8.5, 9.5],
  bgLight: [0xe4eae7, 0xdde3ee, 0xe8e4ee, 0xe6ece8, 0xd9e4e1],
  bgDark: [0x10201d, 0x141b2b, 0x1a1624, 0x10201d, 0x0e1b19],
};

const smooth = (t) => t * t * (3 - 2 * t);
const keyframe = (arr, s) => {
  const i = Math.min(Math.floor(s), arr.length - 2);
  return arr[i] + (arr[i + 1] - arr[i]) * smooth(s - i);
};
const keyframeColor = (arr, s, a, b) => {
  const i = Math.min(Math.floor(s), arr.length - 2);
  a.set(arr[i]);
  b.set(arr[i + 1]);
  return a.lerp(b, smooth(s - i));
};
const lathe = (points, material) =>
  new THREE.Mesh(
    new THREE.LatheGeometry(
      points.map(([x, y]) => new THREE.Vector2(x, y)),
      72,
    ),
    material,
  );

export default function HaldenLanding() {
  const canvasRef = useRef(null);
  const targetColor = useRef(new THREE.Color(GLAZES[0].color));
  const [glaze, setGlaze] = useState(0);

  // Changing the glaze only updates the target; the render loop eases toward it.
  useEffect(() => {
    targetColor.current.set(GLAZES[glaze].color);
  }, [glaze]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const darkQuery = matchMedia("(prefers-color-scheme: dark)");

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 5, 4);
    const fill = new THREE.DirectionalLight(0xbfd8ff, 0.5);
    fill.position.set(-4, 2, -3);
    scene.add(key, fill);

    const material = new THREE.MeshStandardMaterial({
      color: GLAZES[0].color,
      roughness: 0.28,
      metalness: 0,
      side: THREE.DoubleSide,
    });

    const dripper = lathe(
      [
        [0.18, -0.62],
        [0.2, -0.74],
        [0.42, -0.74],
        [0.55, -0.6],
        [1.28, 0.7],
        [1.33, 0.76],
        [1.3, 0.82],
        [1.22, 0.82],
        [1.16, 0.72],
        [0.24, -0.5],
        [0.18, -0.62],
      ],
      material,
    );
    const carafe = lathe(
      [
        [0.01, -1.3],
        [0.9, -1.3],
        [1.15, -1],
        [1.2, -0.4],
        [1, 0.3],
        [0.55, 0.9],
        [0.5, 1.2],
        [0.58, 1.28],
        [0.5, 1.3],
        [0.44, 1.2],
        [0.46, 0.9],
        [0.9, 0.3],
        [1.08, -0.4],
        [1.02, -0.95],
        [0.8, -1.2],
        [0.01, -1.2],
      ],
      material,
    );
    const group = new THREE.Group();
    group.add(dripper, carafe);
    scene.add(group);

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", resize);
    resize();

    const colorA = new THREE.Color();
    const colorB = new THREE.Color();
    let smoothed = 0;
    let raf;

    const frame = (t) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      smoothed += (p - smoothed) * (reduceMotion ? 1 : 0.08);

      const s = smoothed * (KF.explode.length - 1);
      const mobile = window.innerWidth < 700;
      const e = keyframe(KF.explode, s);

      dripper.position.y = 0.75 + 1.7 * e;
      carafe.position.y = -1.2 - 0.8 * e;
      group.rotation.y =
        keyframe(KF.rotY, s) + (reduceMotion ? 0 : t * 0.00012);
      group.position.x = mobile ? 0 : keyframe(KF.groupX, s) * 1.7;

      const ly = keyframe(KF.lookY, s);
      camera.position.set(
        0,
        ly + 1 + (mobile ? 0.4 : 0),
        keyframe(KF.camZ, s) + (mobile ? 3 : 0),
      );
      camera.lookAt(0, ly - (mobile ? 1.3 : 0), 0);

      material.color.lerp(targetColor.current, reduceMotion ? 1 : 0.08);

      const bg = keyframeColor(
        darkQuery.matches ? KF.bgDark : KF.bgLight,
        s,
        colorA,
        colorB,
      );
      renderer.setClearColor(bg, 1);
      document.body.style.background = "#" + bg.getHexString();

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      dripper.geometry.dispose();
      carafe.geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <style>{css}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      <main>
        <section>
          <div className="col">
            <h1>Pour-over, shaped by hand</h1>
            <p>
              Halden is a ceramic dripper and carafe, thrown and glazed in small
              batches. Scroll to take it apart.
            </p>
            <a className="btn" href="#order">
              Order the set
            </a>
          </div>
        </section>

        <section className="r">
          <div className="col">
            <h2>The dripper</h2>
            <p>
              A steep cone with one wide outlet. Water passes through the
              grounds evenly and a cup finishes in about three minutes.
            </p>
          </div>
        </section>

        <section>
          <div className="col">
            <h2>The carafe</h2>
            <p>
              Holds 600 ml and pours without dripping. The neck is cut to fit
              the dripper with no gasket.
            </p>
          </div>
        </section>

        <section className="r">
          <div className="col">
            <h2>Four glazes</h2>
            <p>Each piece is dipped by hand, so no two sets match exactly.</p>
            <div className="sw" role="group" aria-label="Glaze color">
              {GLAZES.map((g, i) => (
                <button
                  key={g.name}
                  type="button"
                  aria-label={g.name}
                  aria-pressed={i === glaze}
                  style={{
                    background: "#" + g.color.toString(16).padStart(6, "0"),
                  }}
                  onClick={() => setGlaze(i)}
                />
              ))}
            </div>
            <p className="glaze-name" aria-live="polite">
              {GLAZES[glaze].name}
            </p>
          </div>
        </section>

        <section id="order">
          <div className="col">
            <h2>Brew your first cup</h2>
            <p>Sets ship within two weeks, packed in recycled pulp.</p>
            <a className="btn" href="#order">
              Order the set
            </a>
          </div>
        </section>
      </main>
    </>
  );
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,700&display=swap");
:root{--ink:#14231F;--muted:#44564F;--panel:rgba(255,255,255,.62);--line:rgba(20,35,31,.25);--btn-text:#fff}
@media (prefers-color-scheme:dark){:root{--ink:#E6F0EC;--muted:#9DB3AB;--panel:rgba(16,32,29,.62);--line:rgba(230,240,236,.3);--btn-text:#10201D}}
*{box-sizing:border-box}
body{margin:0;background:#E4EAE7;color:var(--ink);font-family:"Bricolage Grotesque",system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.5}
canvas{position:fixed;inset:0;width:100%;height:100%;display:block;z-index:0;pointer-events:none}
section{position:relative;z-index:1;min-height:100vh;display:flex;align-items:center;padding:4rem 6vw}
section.r{justify-content:flex-end}
.col{max-width:26rem;background:var(--panel);backdrop-filter:blur(6px);padding:1.5rem 1.75rem;border-radius:6px}
h1,h2{margin:0 0 .75rem;line-height:1.02;letter-spacing:-.02em;font-weight:700}
h1{font-size:clamp(2.8rem,7vw,5rem)}
h2{font-size:clamp(2rem,4.5vw,3rem)}
p{margin:0 0 1rem;color:var(--muted);font-size:1.05rem}
.btn{display:inline-block;background:var(--ink);color:var(--btn-text);font:inherit;font-weight:700;padding:.8rem 1.4rem;border-radius:4px;text-decoration:none}
.sw{display:flex;gap:.75rem;margin:1rem 0 .5rem}
.sw button{width:2.75rem;height:2.75rem;border-radius:50%;border:2px solid transparent;outline:1px solid var(--line);outline-offset:2px;cursor:pointer;padding:0}
.sw button[aria-pressed="true"]{border-color:var(--ink);outline-color:var(--ink)}
:focus-visible{outline:3px solid #2D4BA0;outline-offset:3px}
.glaze-name{font-weight:700;color:var(--ink);margin:0}
@media (max-width:700px){section{align-items:flex-end;padding:2rem 1rem 2.5rem}section.r{justify-content:flex-start}.col{max-width:none;width:100%}}
`;
