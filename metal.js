// Yüzüklerin metali ve yansımaları: her sahnenin kendi ortamı, ince çizikler, oyuklarda kararma, kenarlarda parlama
// Köşe rengini (kir) gercekci.py yazar: r = girinti gölgesi, g = kenar (0.5 düz, 1 çıkıntı, 0 oyuk)
import * as THREE from "three";

// hazır 3D gürültü (32³, döşenir): piksel başına hesaplamaktan çok daha hızlı
const N3 = 32, veri = new Uint8Array(N3 ** 3); { let k = 1234567; for (let i = 0; i < veri.length; i++) { k = (Math.imul(k, 1664525) + 1013904223) >>> 0; veri[i] = k >>> 24; } }
export const gurultuDoku = new THREE.Data3DTexture(veri, N3, N3, N3); gurultuDoku.format = THREE.RedFormat; gurultuDoku.minFilter = gurultuDoku.magFilter = THREE.LinearFilter; gurultuDoku.wrapS = gurultuDoku.wrapT = gurultuDoku.wrapR = THREE.RepeatWrapping; gurultuDoku.unpackAlignment = 1; gurultuDoku.needsUpdate = true;
export const GURULTU3 = "uniform highp sampler3D gur; float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return texture(gur, (i + f + 0.5) / 32.0).r; }";

/* Sahne ortamı: arka plan görseli yüzüğün çevresine sarılır, üstüne yumuşak ışık kutuları eklenir.
   lamba: [x, y, z yönü, genişlik, yükseklik, güç, r, g, b] */
const ORTAM = {
  ates: { dosya: "ates-uzak", guc: 1.5, zemin: [0.55, 0.13, 0.02], tavan: [0.05, 0.03, 0.028], lamba: [[0.6, 0.75, 0.6, 0.34, 0.16, 7, 1, 0.80, 0.56], [-0.95, 0.25, 0.35, 0.09, 0.50, 5, 1, 0.62, 0.34], [0.1, -0.8, 0.7, 0.70, 0.16, 3.2, 1, 0.34, 0.07], [0.9, 0.1, -0.5, 0.10, 0.45, 4, 1, 0.55, 0.25]] },
  elf: { dosya: "elf-uzak", guc: 1.0, zemin: [0.05, 0.038, 0.02], tavan: [0.52, 0.57, 0.64], lamba: [[0.5, 0.8, 0.5, 0.36, 0.17, 7, 1, 0.94, 0.82], [-0.9, 0.35, 0.4, 0.10, 0.46, 4, 0.86, 0.93, 1], [0.9, 0.2, -0.3, 0.09, 0.40, 3.5, 1, 0.86, 0.62]] },
  cuce: { dosya: "cuce-uzak", guc: 1.5, zemin: [0.10, 0.045, 0.016], tavan: [0.10, 0.13, 0.18], lamba: [[0.35, 0.85, 0.5, 0.36, 0.17, 8, 0.86, 0.93, 1], [-0.95, 0.1, 0.45, 0.10, 0.44, 5.5, 1, 0.60, 0.28], [0.95, 0.1, 0.35, 0.10, 0.44, 5.5, 1, 0.60, 0.28], [0, -0.55, 0.9, 0.40, 0.08, 1.8, 1, 0.55, 0.25]] },
  insan: { dosya: "insan-uzak", guc: 0.85, zemin: [0.045, 0.034, 0.024], tavan: [0.17, 0.15, 0.13], lamba: [[0.7, 0.65, 0.5, 0.34, 0.18, 7.5, 1, 0.86, 0.62], [-0.9, 0.3, 0.45, 0.09, 0.48, 3.6, 0.88, 0.93, 1], [0.6, 0.15, -0.8, 0.16, 0.40, 3.5, 1, 0.82, 0.55]] } };

/** Her sahne için { kup, metal } döndürür: kup taşlara, metal (ön süzülmüş) MeshStandardMaterial'e */
export async function ortamlariKur(cizer) {
  const pmrem = new THREE.PMREMGenerator(cizer), sahne = new THREE.Scene(), sonuc = {}, bos = new THREE.DataTexture(new Uint8Array([70, 60, 50, 255]), 1, 1); bos.needsUpdate = true;
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { d: { value: null }, guc: { value: 1 }, zemin: { value: new THREE.Vector3() }, tavan: { value: new THREE.Vector3() }, yon: { value: [] }, olcu: { value: [] }, renk: { value: [] } },
    vertexShader: "varying vec3 y; void main() { y = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 y; uniform sampler2D d; uniform float guc; uniform vec3 zemin, tavan, yon[4], renk[4]; uniform vec2 olcu[4];
      void main() { vec3 v = normalize(y); float a = atan(v.x, -v.z) / 3.14159265, e = asin(clamp(v.y, -1.0, 1.0)) / 1.5707963; float u = abs(fract(a * 0.75 + 0.25) * 2.0 - 1.0);
        vec3 r = texture2D(d, vec2(u, clamp(0.46 + e * 0.85, 0.02, 0.98))).rgb; float L = dot(r, vec3(0.3, 0.6, 0.1)); r *= guc * (0.14 + 1.05 * L + 3.0 * smoothstep(0.62, 1.0, L) + 1.3 * smoothstep(0.25, 0.6, r.r - r.b));
        r = mix(r, tavan, smoothstep(0.42, 0.80, e)); r = mix(r, zemin, smoothstep(-0.38, -0.75, e));
        for (int i = 0; i < 4; i++) { vec3 z = yon[i]; float c = dot(v, z); if (c <= 0.0 || olcu[i].x <= 0.0) continue; vec3 x = normalize(cross(vec3(0.0, 1.0, 0.001), z)), w = cross(z, x); vec2 p = vec2(dot(v, x), dot(v, w)) / c, q = abs(p) / olcu[i];      // kenarı yumuşak, ortası sıcak ışık kutusu
          float k = smoothstep(1.12, 0.80, q.x) * smoothstep(1.12, 0.80, q.y); r += renk[i] * k * (0.72 + 0.28 * smoothstep(1.0, 0.0, length(q))); }
        gl_FragColor = vec4(r, 1.0); }` });
  sahne.add(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), m));
  await Promise.all(Object.entries(ORTAM).map(async ([ad, c]) => {
    const doku = await new THREE.TextureLoader().loadAsync("arkaplan/katman/" + c.dosya + ".webp").catch(() => bos); doku.colorSpace = THREE.SRGBColorSpace;
    const kup = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), k = new THREE.CubeCamera(0.1, 10, kup), q = m.uniforms;
    q.d.value = doku; q.guc.value = c.guc; q.zemin.value.set(...c.zemin); q.tavan.value.set(...c.tavan); const l = Array.from({ length: 4 }, (_, i) => c.lamba[i] ?? [0, 1, 0, 0, 0, 0, 0, 0, 0]);
    q.yon.value = l.map((a) => new THREE.Vector3(a[0], a[1], a[2]).normalize()); q.olcu.value = l.map((a) => new THREE.Vector2(a[3], a[4])); q.renk.value = l.map((a) => new THREE.Vector3(a[6], a[7], a[8]).multiplyScalar(a[5]));
    k.update(cizer, sahne); sonuc[ad] = { kup: kup.texture, metal: pmrem.fromCubemap(kup.texture).texture }; if (doku !== bos) doku.dispose(); }));
  pmrem.dispose(); m.dispose(); return sonuc;
}

/* Metal türleri. renk: ışığı yansıtma rengi, puruz: parlaklık (küçük = ayna), kir: oyuklardaki kararma, cizik: aşınma */
const METALLER = {
  Altin:      { renk: [1.0, 0.70, 0.30], puruz: 0.17, kir: 0.75, cizik: 0.55, is: [0.10, 0.045, 0.014] },
  AltinEski:  { renk: [0.98, 0.64, 0.25], puruz: 0.23, kir: 0.95, cizik: 0.6, is: [0.075, 0.034, 0.012] },
  AltinSoluk: { renk: [0.96, 0.74, 0.42], puruz: 0.22, kir: 0.8, cizik: 0.7, is: [0.08, 0.045, 0.02] },
  Mithril:    { renk: [0.90, 0.93, 0.97], puruz: 0.12, kir: 0.7, cizik: 0.15, is: [0.05, 0.06, 0.08] },
  GumusEski:  { renk: [0.80, 0.785, 0.76], puruz: 0.17, kir: 1.0, cizik: 0.6, is: [0.035, 0.031, 0.028] },
  GumusKoyu:  { renk: [0.17, 0.16, 0.155], puruz: 0.38, kir: 0.8, cizik: 0.8, is: [0.02, 0.018, 0.016] },
  Pirlanta:   { renk: [0.86, 0.90, 0.95], puruz: 0.12, kir: 0, cizik: 0, is: [0.10, 0.12, 0.14] } };
const DOKU = `varying vec3 vKir, vMm; uniform vec3 isRenk; uniform float kirGuc, cizikGuc;
  ${GURULTU3}
  float cizgi(vec3 p, vec3 e, float s) { vec3 a = normalize(cross(e, vec3(0.31, 0.77, 0.55))), b = cross(e, a); float x = n3(vec3(dot(p, a) * s, dot(p, b) * s, dot(p, e) * 0.35)); return smoothstep(0.80, 0.93, x); }      // e yönünde uzayan ince çizik
  float yuzey(vec3 p, float ince) { float c = cizgi(p, normalize(vec3(0.8, 0.2, 0.55)), 9.0) + cizgi(p + 7.0, normalize(vec3(-0.35, 0.75, 0.55)), 11.0) * 0.8 + cizgi(p + 19.0, normalize(vec3(0.1, -0.5, 0.86)), 7.0) * 0.7;
    return (n3(p * 0.7) - 0.5) * 0.020 + (n3(p * 2.7) - 0.5) * 0.006 - c * 0.0022 * ince; }`;
export function metalYap(mesh, ortam) {
  const m = mesh.material, t = METALLER[m.name], g = mesh.geometry; if (!t || !m.isMeshStandardMaterial) return;
  g.setAttribute("kir", g.attributes.color ?? new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => (i % 3 === 0 ? 1 : i % 3 === 1 ? 0.5 : 0)), 3)); g.deleteAttribute("color");
  m.vertexColors = false; m.color.setRGB(...t.renk); m.metalness = 1; m.roughness = t.puruz; m.emissive.setRGB(...(m.name === "Pirlanta" ? [0.20, 0.23, 0.27] : [0, 0, 0])); m.emissiveIntensity = 1; m.envMap = ortam.metal; m.side = THREE.FrontSide;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { gur: { value: gurultuDoku }, isRenk: { value: new THREE.Vector3(...t.is) }, kirGuc: { value: t.kir }, cizikGuc: { value: t.cizik } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 kir; varying vec3 vKir, vMm;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvKir = kir; vMm = position * 1000.0;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform mat3 normalMatrix;\n" + DOKU)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        float ao = vKir.r, eg = vKir.g * 2.0 - 1.0, piksel = length(fwidth(vMm)), ince = smoothstep(0.16, 0.03, piksel), leke = n3(vMm * 0.55 + 4.0) * 0.6 + n3(vMm * 1.9) * 0.4;
        float kirli = clamp((smoothstep(0.80, 0.18, ao) * 0.85 + smoothstep(0.10, 0.9, -eg) * 0.55) * (0.65 + 0.7 * leke), 0.0, 1.0) * kirGuc, parlak = smoothstep(0.15, 0.8, eg) * (1.0 - kirli);
        diffuseColor.rgb = mix(diffuseColor.rgb * (0.93 + 0.12 * leke), isRenk, min(kirli, 0.93)); diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * 1.12 + 0.02, 1.0), parlak);
        roughnessFactor = clamp(roughnessFactor + cizikGuc * (leke - 0.45) * 0.20 + kirli * 0.34 - parlak * 0.07 + (1.0 - ince) * 0.02 * cizikGuc, 0.05, 1.0);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        if (cizikGuc > 0.0) { float e = max(0.02, piksel * 0.7), y0 = yuzey(vMm, ince); vec3 gr = vec3(yuzey(vMm + vec3(e, 0, 0), ince), yuzey(vMm + vec3(0, e, 0), ince), yuzey(vMm + vec3(0, 0, e), ince)) - y0;      // dövme izi ve çizikler
          vec3 gv = normalMatrix * (gr / e) * cizikGuc; normal = normalize(normal - (gv - normal * dot(gv, normal)) * 0.75 * smoothstep(0.9, 0.2, piksel)); }`)
      .replace("#include <aomap_fragment>", `{ float nv = saturate(dot(normal, normalize(vViewPosition))), o = saturate(pow(nv + ao, exp2(-16.0 * material.roughness - 1.0)) - 1.0 + ao); vec3 cok = mix(material.specularColor * 0.55, vec3(1.0), o) * mix(0.35, 1.0, o);      // oyukta ışık metalden seker, rengi koyulaşır
          reflectedLight.indirectSpecular *= cok; reflectedLight.directSpecular *= mix(0.12, 1.0, smoothstep(0.25, 0.85, ao)); reflectedLight.indirectDiffuse *= ao; }`)
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\n{ float b = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); if (b > 1.2) gl_FragColor.rgb *= (1.2 + (b - 1.2) / (1.0 + (b - 1.2) * 0.38)) / b; }");      // aşırı parlama sıkışır, kenarlar tırtıklanmaz
  }; m.customProgramCacheKey = () => "metal"; m.needsUpdate = true;
}
