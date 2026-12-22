import { useEffect, useRef, useState } from 'react';
import { SAFE_ART } from './public-config.js';

function CssVaultFallback({ ready }) {
  return (
    <div className={`ds-vault-fallback${ready ? ' is-ready' : ''}`} aria-hidden="true">
      <div className="ds-vf-cube">
        <div className="ds-vf-lid">
          <img src={SAFE_ART.classicMetal} alt="" className="ds-vf-tex" />
          <div className="ds-vf-strap-v" />
          <div className="ds-vf-strap-h" />
        </div>
        <div className="ds-vf-seam" />
        <div className="ds-vf-body">
          <img src={SAFE_ART.classicMetal} alt="" className="ds-vf-tex" />
          <div className="ds-vf-strap-v" />
          <div className="ds-vf-strap-h" />
          <div className="ds-vf-corner ds-vf-corner--tl" />
          <div className="ds-vf-corner ds-vf-corner--tr" />
          <div className="ds-vf-corner ds-vf-corner--bl" />
          <div className="ds-vf-corner ds-vf-corner--br" />
          <div className="ds-vf-clasp">
            <div className="ds-vf-core" />
          </div>
        </div>
      </div>
      <div className="ds-vf-shadow" />
    </div>
  );
}

export default function DoomsdayVaultBox({ ready }) {
  const hostRef = useRef(null);
  const readyRef = useRef(ready);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let disposed = false;
    let cleanup = null;

    const reducedMotion = Boolean(
      typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );

    import('three')
      .then(THREE => {
        if (disposed || !host) return;

        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          if (!disposed) setWebglReady(false);
          return;
        }

        const width = host.clientWidth || 340;
        const height = host.clientHeight || 300;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.24;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = 'ds-vault-canvas';
        renderer.domElement.setAttribute('aria-hidden', 'true');
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
        camera.position.set(0, 1.32, 4.95);
        camera.lookAt(0, -0.05, 0);

        // Cinema lighting — procedural studio reflections + emerald Latverian key + warm gold rim
        import('three/examples/jsm/environments/RoomEnvironment.js')
          .then(({ RoomEnvironment }) => {
            if (disposed) return;
            const pmrem = new THREE.PMREMGenerator(renderer);
            const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
            scene.environment = envRT.texture;
            scene.environmentIntensity = 0.68;
            pmrem.dispose();
            disposables.push(envRT);
            renderer.render(scene, camera);
          })
          .catch(() => {});

        const ambient = new THREE.AmbientLight(0xb2ccc0, 0.9);
        scene.add(ambient);

        const hemi = new THREE.HemisphereLight(0xaef2ce, 0x16241b, 1.25);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.8);
        keyLight.position.set(3.8, 5.2, 4.6);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x9edcb9, 1.35);
        fillLight.position.set(-4.2, 2.6, 3.0);
        scene.add(fillLight);

        const emeraldRim = new THREE.PointLight(0x51db8d, 10.5, 13, 1.5);
        emeraldRim.position.set(-2.9, 1.4, 2.4);
        scene.add(emeraldRim);

        const goldRim = new THREE.PointLight(0xf4dca2, 12.0, 13, 1.5);
        goldRim.position.set(3.1, 1.9, 2.0);
        scene.add(goldRim);

        const coreLight = new THREE.PointLight(0x51db8d, 3.2, 5.2, 1.8);
        coreLight.position.set(0, 0.08, 1.65);
        scene.add(coreLight);

        const seamLight = new THREE.PointLight(0xdabb79, 0.4, 4.5, 1.8);
        seamLight.position.set(0, 0.48, 0);
        scene.add(seamLight);

        // Load real brushed emerald-steel texture from the Doomsday Clock asset pack
        const disposables = [];
        const trackGeo = g => {
          disposables.push(g);
          return g;
        };
        const trackMat = m => {
          disposables.push(m);
          return m;
        };

        const loader = new THREE.TextureLoader();
        const metalTex = loader.load(SAFE_ART.classicMetal, () => {
          if (!disposed) renderer.render(scene, camera);
        });
        metalTex.colorSpace = THREE.SRGBColorSpace;
        metalTex.wrapS = THREE.RepeatWrapping;
        metalTex.wrapT = THREE.RepeatWrapping;
        metalTex.repeat.set(1, 1);

        // Materials — balanced PBR so brushed emerald steel & antique gold read clearly
        const armorMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x4f7560,
            map: metalTex,
            metalness: 0.62,
            roughness: 0.34,
          }),
        );

        const gunmetalMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x3b4841,
            metalness: 0.72,
            roughness: 0.3,
          }),
        );

        const goldMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe6c882,
            metalness: 0.76,
            roughness: 0.24,
          }),
        );

        const darkGoldMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xb38a4a,
            metalness: 0.74,
            roughness: 0.3,
          }),
        );

        const seamMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x102519,
            emissive: 0x51db8d,
            emissiveIntensity: 1.5,
            roughness: 0.2,
            metalness: 0.1,
          }),
        );

        const coreMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xdfffe8,
            emissive: 0x51db8d,
            emissiveIntensity: 2.1,
            roughness: 0.12,
            metalness: 0.2,
          }),
        );

        // Master vault group
        const vault = new THREE.Group();
        vault.position.y = -0.08;
        scene.add(vault);

        // Base chest (neutral heavy rectangular reliquary — zero product silhouette)
        const baseMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 1.18, 1.82)), armorMat);
        baseMesh.position.y = -0.34;
        vault.add(baseMesh);

        // Recessed plinth foot
        const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.48, 0.14, 1.92)), gunmetalMat);
        plinth.position.y = -0.96;
        vault.add(plinth);

        // Engraved horizontal belt around base
        const baseTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.44, 0.08, 1.88)), gunmetalMat);
        baseTrim.position.y = 0.22;
        vault.add(baseTrim);

        // Glowing internal energy seam (emerald when locked, radiant gold when ready)
        const seamMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.32, 0.11, 1.76)), seamMat);
        seamMesh.position.y = 0.28;
        vault.add(seamMesh);

        // Base vertical gold ribbon strap
        const strapVBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 1.24, 1.86)), goldMat);
        strapVBase.position.y = -0.32;
        vault.add(strapVBase);

        // Base horizontal gold ribbon strap
        const strapHBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.42, 0.22, 1.86)), goldMat);
        strapHBase.position.y = -0.26;
        vault.add(strapHBase);

        // Corner armor brackets + brass rivets on base
        const cornerGeo = trackGeo(new THREE.BoxGeometry(0.18, 1.18, 0.18));
        const rivetGeo = trackGeo(new THREE.SphereGeometry(0.036, 12, 12));
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const bracket = new THREE.Mesh(cornerGeo, gunmetalMat);
            bracket.position.set(sx * 1.15, -0.34, sz * 0.87);
            vault.add(bracket);

            for (const ry of [-0.72, 0.04]) {
              const rivet = new THREE.Mesh(rivetGeo, darkGoldMat);
              rivet.position.set(sx * 1.22, ry, sz * 0.94);
              vault.add(rivet);
            }
          }
        }

        // Front mechanical octagonal Latverian clasp
        const claspGroup = new THREE.Group();
        claspGroup.position.set(0, -0.22, 0.95);
        vault.add(claspGroup);

        const outerOct = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.41, 0.09, 8)), gunmetalMat);
        outerOct.rotation.x = Math.PI / 2;
        outerOct.rotation.y = Math.PI / 8;
        claspGroup.add(outerOct);

        const goldOct = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.11, 8)), goldMat);
        goldOct.rotation.x = Math.PI / 2;
        goldOct.rotation.y = Math.PI / 8;
        claspGroup.add(goldOct);

        const innerBed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.125, 8)), gunmetalMat);
        innerBed.rotation.x = Math.PI / 2;
        innerBed.rotation.y = Math.PI / 8;
        claspGroup.add(innerBed);

        const coreGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.145, 0)), coreMat);
        coreGem.position.z = 0.05;
        coreGem.scale.set(0.86, 1.08, 0.55);
        claspGroup.add(coreGem);

        // Lid group (lifts & tilts gently when unlocked!)
        const lidGroup = new THREE.Group();
        lidGroup.position.set(0, 0.46, 0);
        vault.add(lidGroup);

        const lidBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.56, 0.34, 1.98)), armorMat);
        lidGroup.add(lidBody);

        const lidCrown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.14, 0.12, 1.56)), gunmetalMat);
        lidCrown.position.y = 0.21;
        lidGroup.add(lidCrown);

        const lidEdge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.055, 2.02)), goldMat);
        lidEdge.position.y = -0.15;
        lidGroup.add(lidEdge);

        // Lid gold cross straps
        const lidStrapV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.38, 2.02)), goldMat);
        lidStrapV.position.y = 0.02;
        lidGroup.add(lidStrapV);

        const lidStrapH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.38, 0.26)), goldMat);
        lidStrapH.position.y = 0.02;
        lidGroup.add(lidStrapH);

        // Architectural forged gold seal crest on top (replaces cartoon bow)
        const crestBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.1, 8)), goldMat);
        crestBase.position.y = 0.3;
        crestBase.rotation.y = Math.PI / 8;
        lidGroup.add(crestBase);

        const crestGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.16, 0)), coreMat);
        crestGem.position.y = 0.39;
        crestGem.scale.set(1, 0.72, 1);
        lidGroup.add(crestGem);

        // Symmetrical sculpted forged gold loops on lid (both arches curve cleanly upward)
        const loopGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.044, 14, 28, Math.PI));
        for (const side of [-1, 1]) {
          const loop = new THREE.Mesh(loopGeo, goldMat);
          loop.position.set(side * 0.28, 0.3, 0);
          loop.rotation.set(0, 0, side * -0.18);
          loop.scale.set(1.22, 0.82, 0.92);
          lidGroup.add(loop);
        }

        // Subtle floating embers around the vault
        const particleCount = 46;
        const posArray = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 1.65 + Math.random() * 1.45;
          posArray[i * 3] = Math.cos(angle) * radius;
          posArray[i * 3 + 1] = -0.9 + Math.random() * 2.4;
          posArray[i * 3 + 2] = Math.sin(angle) * radius;
        }
        const pGeo = trackGeo(new THREE.BufferGeometry());
        pGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const pMat = trackMat(
          new THREE.PointsMaterial({
            color: 0xdabb79,
            size: 0.042,
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
          }),
        );
        const embers = new THREE.Points(pGeo, pMat);
        scene.add(embers);

        // Contact shadow disc
        const shadowMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: 0x020403,
            transparent: true,
            opacity: 0.62,
            depthWrite: false,
          }),
        );
        const shadowDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.75, 40)), shadowMat);
        shadowDisc.rotation.x = -Math.PI / 2;
        shadowDisc.position.y = -1.16;
        shadowDisc.scale.set(1.18, 0.82, 1);
        scene.add(shadowDisc);

        // Pointer drag-to-inspect state
        let targetRotY = -0.42;
        let targetRotX = 0.08;
        let currentRotY = targetRotY;
        let currentRotX = targetRotX;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const onPointerDown = event => {
          dragging = true;
          lastX = event.clientX;
          lastY = event.clientY;
          host.setPointerCapture?.(event.pointerId);
        };
        const onPointerMove = event => {
          if (!dragging) return;
          const dx = event.clientX - lastX;
          const dy = event.clientY - lastY;
          lastX = event.clientX;
          lastY = event.clientY;
          targetRotY += dx * 0.009;
          targetRotX = Math.max(-0.28, Math.min(0.42, targetRotX + dy * 0.006));
          if (reducedMotion) {
            currentRotY = targetRotY;
            currentRotX = targetRotX;
            vault.rotation.set(currentRotX, currentRotY, 0);
            renderer.render(scene, camera);
          }
        };
        const onPointerUp = event => {
          dragging = false;
          host.releasePointerCapture?.(event.pointerId);
        };

        host.addEventListener('pointerdown', onPointerDown);
        host.addEventListener('pointermove', onPointerMove);
        host.addEventListener('pointerup', onPointerUp);
        host.addEventListener('pointercancel', onPointerUp);

        const onResize = () => {
          if (disposed || !host) return;
          const w = host.clientWidth || 340;
          const h = host.clientHeight || 300;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          renderer.render(scene, camera);
        };
        window.addEventListener('resize', onResize);

        let rafId = 0;
        const startTime = performance.now();
        const emeraldColor = new THREE.Color(0x51db8d);
        const goldColor = new THREE.Color(0xf4dca2);

        const updateVisualState = elapsed => {
          const isReady = readyRef.current;
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.1);

          seamMat.emissive.lerp(isReady ? goldColor : emeraldColor, 0.08);
          seamMat.emissiveIntensity = isReady ? 2.4 + pulse * 1.1 : 1.0 + pulse * 0.65;

          coreMat.emissive.lerp(isReady ? goldColor : emeraldColor, 0.08);
          coreMat.emissiveIntensity = isReady ? 2.6 + pulse * 1.0 : 1.65 + pulse * 0.75;

          coreLight.color.lerp(isReady ? goldColor : emeraldColor, 0.08);
          coreLight.intensity = isReady ? 6.5 + pulse * 1.8 : 2.8 + pulse * 1.0;

          seamLight.intensity = isReady ? 9.5 + pulse * 2.4 : 0.4;
          pMat.color.lerp(isReady ? goldColor : emeraldColor, 0.04);

          const targetLidY = isReady ? 0.62 + pulse * 0.03 : 0.46;
          const targetLidTilt = isReady ? -0.14 : 0;
          lidGroup.position.y += (targetLidY - lidGroup.position.y) * 0.08;
          lidGroup.rotation.x += (targetLidTilt - lidGroup.rotation.x) * 0.08;
        };

        const renderFrame = () => {
          if (disposed) return;
          if (document.visibilityState === 'hidden') {
            rafId = requestAnimationFrame(renderFrame);
            return;
          }
          const elapsed = (performance.now() - startTime) * 0.001;
          if (!dragging && !reducedMotion) {
            targetRotY += 0.0022;
          }
          currentRotY += (targetRotY - currentRotY) * 0.09;
          currentRotX += (targetRotX - currentRotX) * 0.09;

          vault.rotation.y = currentRotY;
          vault.rotation.x = currentRotX;
          vault.position.y = reducedMotion ? -0.06 : -0.08 + Math.sin(elapsed * 1.3) * 0.055;
          coreGem.rotation.y = elapsed * 0.9;
          crestGem.rotation.y = -elapsed * 0.7;
          embers.rotation.y = elapsed * 0.08;

          updateVisualState(elapsed);
          renderer.render(scene, camera);
          if (!reducedMotion) {
            rafId = requestAnimationFrame(renderFrame);
          }
        };

        updateVisualState(0);
        vault.rotation.set(currentRotX, currentRotY, 0);
        renderer.render(scene, camera);
        if (!reducedMotion) {
          rafId = requestAnimationFrame(renderFrame);
        }

        cleanup = () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('resize', onResize);
          host.removeEventListener('pointerdown', onPointerDown);
          host.removeEventListener('pointermove', onPointerMove);
          host.removeEventListener('pointerup', onPointerUp);
          host.removeEventListener('pointercancel', onPointerUp);
          metalTex.dispose();
          for (const item of disposables) item.dispose?.();
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {
        if (!disposed) setWebglReady(false);
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className={`ds-vault-wrap${ready ? ' is-ready' : ''}`}>
      <div className="ds-vault-aura" aria-hidden="true" />
      <div className="ds-vault-reticles" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div ref={hostRef} className="ds-vault-stage" aria-label="Interactive 3D sealed Doomsday vault">
        {!webglReady ? <CssVaultFallback ready={ready} /> : null}
      </div>
      <span className="ds-vault-stamp">
        {ready ? 'SEAL UNLOCKED · READY TO OPEN' : 'CLASSIFIED RELIQUARY · SEALED'}
      </span>
      <span className="ds-vault-hint">
        {webglReady ? 'Drag to rotate & inspect vault' : 'Sealed until December 23 · 2:00 PM PHT'}
      </span>
    </div>
  );
}
