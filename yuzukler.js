// Yirmi yüzüğün verisi ve taş gölgelendiricisi (index.html kullanır)
import * as THREE from "three";
import { gurultuDoku, GURULTU3 } from "./metal.js";

export const YUZUKLER = {
  "kor-halka": { grup: "tek", ad: "Kor Halka", dosya: "kor_halka.glb?v=2", vurgu: "#ff7a3c", kontur: 0xff9a55, egim: [0.35, 0], y: 0, uzaklik: 0.077,
    metin: "Közde dövüldü, gölgede saklandı. İçinde ve dışında, yalnızca ateşte beliren bir yazıt taşır." },
  "narya": { grup: "elf", ad: "Narya", dosya: "narya.glb?v=10", vurgu: "#ff5a4d", kontur: 0xff9a55, egim: [0.3, -0.65], y: -0.003, uzaklik: 0.086,
    metin: "Ateş Yüzüğü. Yakut taşlı elf yüzüğünü önce Círdan korudu, sonra Gandalf'a emanet etti." },
  "nenya": { grup: "elf", ad: "Nenya", dosya: "nenya.glb?v=10", vurgu: "#bcd8f2", kontur: 0x9cc4ff, egim: [0.3, -0.65], y: -0.002, uzaklik: 0.086,
    metin: "Su Yüzüğü. Mithrilden dövülmüş, beyaz taşlı bu yüzüğü Lothlórien'de Galadriel taşıdı." },
  "vilya": { grup: "elf", ad: "Vilya", dosya: "vilya.glb?v=10", vurgu: "#7fa6ff", kontur: 0xffb070, egim: [0.3, -0.65], y: -0.003, uzaklik: 0.086,
    metin: "Hava Yüzüğü. Üç elf yüzüğünün en güçlüsü; Gil-galad'dan Elrond'a geçti." },
  "cuce-1": { grup: "cuce", kisa: "I", ad: "Cüce Yüzüğü I", dosya: "dwarf_1.glb?v=10", vurgu: "#4fd3a0", kontur: 0xffb070, egim: [0.55, -0.5], y: -0.003, uzaklik: 0.09,
    metin: "Yan yana üç zümrüt piramit, dağ sırasını andıran altın bir çerçevenin içinde." },
  "cuce-2": { grup: "cuce", kisa: "II", ad: "Cüce Yüzüğü II", dosya: "dwarf_2.glb?v=10", vurgu: "#ff6a5a", kontur: 0xffb070, egim: [0.55, -0.5], y: -0.003, uzaklik: 0.09,
    metin: "Çerçeveli iri bir yakut, iki yanında ikişer küçük taş; halkanın kenarında üçgen örgü." },
  "cuce-3": { grup: "cuce", kisa: "III", ad: "Cüce Yüzüğü III", dosya: "dwarf_3.glb?v=10", vurgu: "#a9d8b8", kontur: 0xffb070, egim: [0.55, -0.5], y: -0.003, uzaklik: 0.09,
    metin: "Dört ucu sivri altın bir piramit; ortasında yeşile çalan dumanlı taş, çevresinde küçük pırlantalar." },
  "cuce-4": { grup: "cuce", kisa: "IV", ad: "Cüce Yüzüğü IV", dosya: "dwarf_4.glb?v=10", vurgu: "#6fb4ff", kontur: 0xffb070, egim: [0.3, -0.5], y: -0.006, uzaklik: 0.104,
    metin: "Kaya gibi yontulmuş mavi bir taş, beşgen başlı pençeler ve oymalı köşeli omuzlar." },
  "cuce-5": { grup: "cuce", kisa: "V", ad: "Cüce Yüzüğü V", dosya: "dwarf_5.glb?v=10", vurgu: "#c08cff", kontur: 0xffb070, egim: [0.55, -0.5], y: -0.003, uzaklik: 0.09,
    metin: "Yıldız gibi iç içe geçen altın kareler, ortasında yuvarlak bir ametist." },
  "cuce-6": { grup: "cuce", kisa: "VI", ad: "Cüce Yüzüğü VI", dosya: "dwarf_6.glb?v=10", vurgu: "#cfd05a", kontur: 0xffb070, egim: [0.55, -0.5], y: -0.003, uzaklik: 0.09,
    metin: "Altıgen piramit kesimli zeytin yeşili taş; zikzak oymalı çubuklarla bölünmüş altın omuzlar." },
  "cuce-7": { grup: "cuce", kisa: "VII", ad: "Cüce Yüzüğü VII", dosya: "dwarf_7.glb?v=10", vurgu: "#58cfe0", kontur: 0xffb070, egim: [0.55, -0.5], y: -0.003, uzaklik: 0.09,
    metin: "Turkuaz bir taşın üstüne katlanan altın kapaklar ve mazgal gibi tırtıklı kalın bir halka." },
  "insan-1": { grup: "insan", kisa: "I", ad: "İnsan Yüzüğü I", dosya: "man_1.glb?v=10", vurgu: "#9fe05a", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "Yaprak biçimli yeşil bir taş, çevresine dal gibi sarılan gümüş kollar." },
  "insan-2": { grup: "insan", kisa: "II", ad: "İnsan Yüzüğü II", dosya: "man_2.glb?v=10", vurgu: "#ff6a5a", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "Üst üste üç ince gümüş halka ve onları birleştiren yuvarlak kırmızı taş." },
  "insan-3": { grup: "insan", kisa: "III", ad: "İnsan Yüzüğü III", dosya: "man_3.glb?v=10", vurgu: "#ff5a50", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "İri oval bir yuvada koyu kırmızı taş; arkada birbirini çaprazlayan iki kol." },
  "insan-4": { grup: "insan", kisa: "IV", ad: "İnsan Yüzüğü IV", dosya: "man_4.glb?v=10", vurgu: "#6f94ff", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "Halka boyunca yan yana dizilmiş üç lacivert dikdörtgen taş." },
  "insan-5": { grup: "insan", kisa: "V", ad: "İnsan Yüzüğü V", dosya: "man_5.glb?v=10", vurgu: "#ff8a52", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "İnce bir halkanın V tepesinde küçük, kiremit rengi eşkenar dörtgen taş." },
  "insan-6": { grup: "insan", kisa: "VI", ad: "İnsan Yüzüğü VI", dosya: "man_6.glb?v=10", vurgu: "#a6e052", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "Oval yeşil taş; koyu yan panellerde altın alev motifi." },
  "insan-7": { grup: "insan", kisa: "VII", ad: "İnsan Yüzüğü VII", dosya: "man_7.glb?v=10", vurgu: "#d5e6f5", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "Sekiz tırnakla tutulan tek, berrak yuvarlak taş ve sivri uçlu omuzlar." },
  "insan-8": { grup: "insan", kisa: "VIII", ad: "İnsan Yüzüğü VIII", dosya: "man_8.glb?v=10", vurgu: "#d8d4c8", kontur: 0xb8d0ff, egim: [0.12, 0.13], y: -0.0005, uzaklik: 0.092,
    metin: "Taç biçiminde bir yüzük: on iki sivri kol, her birinin ucunda yonca." },
  "insan-9": { grup: "insan", kisa: "IX", ad: "İnsan Yüzüğü IX", dosya: "man_9.glb?v=10", vurgu: "#6f94ff", kontur: 0xb8d0ff, egim: [0.35, -0.6], y: -0.002, uzaklik: 0.086,
    metin: "Altın yuvada kare lacivert taş, halkayı saran noktalı örgü." }
};
// taşlar: sogurma = her renk kanalının taş içinde ne kadar emildiği (r, g, b), parlaklik = genel ışık
export const TASLAR = {
  AcikYesil:   { sogurma: [0.95, 0.12, 2.6], kirilma: 1.6, parlaklik: 1.4 },
  KoyuKirmizi: { sogurma: [0.35, 3.0, 2.8], kirilma: 1.77, parlaklik: 1.4 },
  Lacivert:    { sogurma: [2.9, 2.1, 0.45], kirilma: 1.6, parlaklik: 1.4 },
  Kiremit:     { sogurma: [0.12, 2.0, 2.8], kirilma: 1.65, parlaklik: 1.4 },
  Dumanli:   { sogurma: [0.58, 0.17, 0.42], kirilma: 1.55, parlaklik: 1.5 },
  Zumrut:    { sogurma: [3.2, 0.62, 1.15], kirilma: 1.58, parlaklik: 1.3 },
  YakutKoyu: { sogurma: [0.18, 2.8, 2.6], kirilma: 1.77, parlaklik: 1.3 },
  Turuncu:   { sogurma: [0.06, 0.95, 2.8], kirilma: 1.65, parlaklik: 1.3 },
  SafirKoyu: { sogurma: [2.6, 0.85, 0.14], kirilma: 1.77, parlaklik: 1.6 },
  Ametist:   { sogurma: [0.65, 2.2, 0.30], kirilma: 1.55, parlaklik: 1.5 },
  Peridot:   { sogurma: [0.42, 0.45, 2.4], kirilma: 1.6, parlaklik: 1.3 },
  Turkuaz:   { sogurma: [2.2, 0.45, 0.28], kirilma: 1.7, parlaklik: 1.5 },
  Yakut: { sogurma: [0.10, 2.6, 2.2], kirilma: 1.77, parlaklik: 1.5 },
  Safir: { sogurma: [2.6, 1.35, 0.08], kirilma: 1.77, parlaklik: 1.7 },
  Elmas: { sogurma: [0.10, 0.05, 0.02], kirilma: 2.2, parlaklik: 2.6 }
};
// Işını taşın düzlem yüzeyleri arasında kırıp yansıtır (taş dışbükey olduğu için yüzey listesi yeter)
export function tasYap(mesh, t, kup, metal, guc = 1) {
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, k = g.attributes.position;
  g.computeBoundingSphere();
  const m = g.boundingSphere.center, R = g.boundingSphere.radius, yuzler = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < k.count; i += 3) {
    [a, b, c].forEach((v, q) => v.fromBufferAttribute(k, i + q).sub(m).divideScalar(R));
    n.copy(b).sub(a).cross(c.clone().sub(a));
    if (n.length() < 1e-5) continue;
    n.normalize(); let d = n.dot(a); if (d < 0) { n.negate(); d = -d; }
    if (!yuzler.some((y) => y.x * n.x + y.y * n.y + y.z * n.z > 0.9992)) yuzler.push(new THREE.Vector4(n.x, n.y, n.z, d));
  }
  mesh.material = new THREE.ShaderMaterial({
    defines: { YUZ: yuzler.length },
    uniforms: { gur: { value: gurultuDoku }, yuzler: { value: yuzler }, merkez: { value: m.clone() }, R: { value: R }, sogurma: { value: new THREE.Vector3(...t.sogurma) },
      kirilma: { value: t.kirilma }, parlaklik: { value: t.parlaklik }, kup: { value: kup }, dis: { value: new THREE.Vector3(m.x, m.y, 0).normalize() }, yuva: { value: metal }, isikGuc: { value: guc } },
    vertexShader: `
      uniform vec3 merkez; uniform float R; varying vec3 vP; varying vec3 vKam;
      void main() {
        vP = (position - merkez) / R;
        vKam = ((inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - merkez) / R;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec4 yuzler[YUZ]; uniform vec3 sogurma, dis, yuva; uniform float kirilma, parlaklik, isikGuc; uniform mat4 modelMatrix; uniform samplerCube kup;
      varying vec3 vP; varying vec3 vKam;
      ${GURULTU3}
      vec3 ortam(vec3 yerel, float bulanik) { return min(textureLod(kup, normalize(mat3(modelMatrix) * yerel), bulanik).rgb, vec3(9.0)); }      // sahnenin kendi yansıması
      vec3 disari(vec3 d) { float alt = smoothstep(0.05, -0.45, dot(d, dis)); return mix(ortam(d, 1.0), yuva * (0.05 + 0.55 * ortam(reflect(d, dis), 3.5)), alt); }      // alttan çıkan ışık metal yuvadan seker
      float fresnel(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
      void main() {
        vec3 v = normalize(vP - vKam), n = normalize(cross(dFdx(vP), dFdy(vP)));
        if (dot(n, v) > 0.0) n = -n;
        // yontma kenarları: komşu yüzeye çok yakın yerde normal yumuşar, kenar ışık tutar
        vec3 n0 = n; float pay = max(0.012, length(fwidth(vP)) * 0.9);
        for (int i = 0; i < YUZ; i++) { if (dot(yuzler[i].xyz, n0) > 0.998) continue; float u = yuzler[i].w - dot(yuzler[i].xyz, vP); n += yuzler[i].xyz * smoothstep(pay, 0.0, u) * 0.8; }
        n = normalize(n + (vec3(n3(vP * 5.0), n3(vP * 5.0 + 9.0), n3(vP * 5.0 + 17.0)) - 0.5) * 0.012);
        if (dot(n, v) > -0.02) n = n0;
        float f0 = pow((kirilma - 1.0) / (kirilma + 1.0), 2.0), F = fresnel(-dot(v, n), f0), sac = (kirilma - 1.0) * 0.022;
        vec3 yansi = F * ortam(reflect(v, n), 0.0), renk = vec3(0.0), gecen = vec3(1.0 - F), p = vP, d = refract(v, n, 1.0 / kirilma);
        for (int s = 0; s < 5; s++) {
          float t = 1e3; vec3 q = -d;
          for (int i = 0; i < YUZ; i++) {
            float h = dot(yuzler[i].xyz, d);
            if (h > 1e-4) { float u = max((yuzler[i].w - dot(yuzler[i].xyz, p)) / h, 0.0); if (u < t) { t = u; q = yuzler[i].xyz; } }
          }
          vec3 ara = p + d * t * 0.5; float bulut = n3(ara * 2.6 + 3.0), tuy = smoothstep(0.70, 0.86, n3(ara * vec3(9.0, 3.0, 6.0)));      // taşın içindeki renk dalgası ve ince kusurlar
          p += d * t; gecen *= exp(-sogurma * t * (0.72 + 0.56 * bulut)) * (1.0 - 0.16 * tuy);
          vec3 cik = refract(d, -q, kirilma);
          if (dot(cik, cik) > 0.0) {
            float f = fresnel(dot(cik, q), f0); vec3 kr = refract(d, -q, kirilma - sac), mv = refract(d, -q, kirilma + sac); if (dot(mv, mv) < 0.1) mv = cik;      // beyaz ışık renklere ayrılır
            renk += gecen * (1.0 - f) * vec3(disari(kr).r, disari(cik).g, disari(mv).b); gecen *= f;
          }
          d = reflect(d, q);
        }
        renk += gecen * ortam(d, 3.0) * 0.6;
        renk = renk * parlaklik + yansi; float b = max(renk.r, max(renk.g, renk.b)); if (b > 1.4) renk *= (1.4 + (b - 1.4) / (1.0 + (b - 1.4) * 0.35)) / b;
        gl_FragColor = vec4(renk * isikGuc, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
      }`
  });
}

