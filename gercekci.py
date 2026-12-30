# Yüzükleri gerçekçi hale getirir: build_*.py çıktısı olan .blend dosyasını okur, yalnızca .glb yazar (.blend değişmez)
# Hepsi:      Blender -b --factory-startup -P gercekci.py
# Seçerek:    Blender -b --factory-startup -P gercekci.py -- dwarf_4 nenya
# 1) metal parçaları tek döküm gibi kaynaştırır, kenarları yuvarlar  2) üçgen sayısını düşürür, ince yüzeyin normallerini taşır
# 3) köşe rengine yazar: R = girinti gölgesi (AO), G = kenar (0.5 düz, 1 çıkıntı, 0 oyuk). Bunları metal.js okur.
import bpy, os, sys, glob, time
import numpy as np
from mathutils import Matrix, kdtree
HERE = os.path.dirname(os.path.abspath(__file__)); CIKTI = os.environ.get("CIKTI", HERE)
HARIC = {"kor_halka"}                          # Tek Yüzük zaten pürüzsüz, yazıtı ayrı malzeme
KORU = {"Pirlanta"}                            # küçük pırlantalar yontulu kalır
VOKSEL, UCGEN = .062, {"narya": 70000, "vilya": 60000, "nenya": 75000, "dwarf_3": 75000, "dwarf_4": 60000, "dwarf_1": 65000, "man_8": 60000}

def sec(o):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
def uygula(o, tur, **k):
    m = o.modifiers.new(tur, tur)
    for a, b in k.items(): setattr(m, a, b)
    sec(o); bpy.ops.object.modifier_apply(modifier=m.name)
def dizi(kol, ad, n, tip=np.float32):
    a = np.empty(len(kol) * n, tip); kol.foreach_get(ad, a); return a.reshape(-1, n) if n > 1 else a
def egrilik(me, tur=3):
    """köşe başına içbükey / dışbükey ölçüsü, komşularla yumuşatılmış"""
    P, N, E = dizi(me.vertices, "co", 3), dizi(me.vertices, "normal", 3), dizi(me.edges, "vertices", 2, np.int32)
    a, b = E[:, 0], E[:, 1]; d = P[b] - P[a]; L = np.maximum((d ** 2).sum(1), 1e-8); n = len(P)
    say = np.maximum(np.bincount(a, minlength=n) + np.bincount(b, minlength=n), 1)
    k = (np.bincount(a, -(N[a] * d).sum(1) / L, n) + np.bincount(b, (N[b] * d).sum(1) / L, n)) / say
    for _ in range(tur): k = .4 * k + .6 * (np.bincount(a, k[b], n) + np.bincount(b, k[a], n)) / say
    return k

def isle(ad):
    t0 = time.time(); bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, ad + ".blend")); sc = bpy.context.scene
    parca = [o for o in sc.objects if o.type == "MESH"]; metal = [o for o in parca if o.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value > .2]
    for o in parca: o.data.transform(Matrix.Scale(1000, 4))
    toplam = sum(len(o.data.polygons) for o in metal)
    for o in metal:
        if o.data.materials[0].name in KORU: continue
        pay = max(.12, len(o.data.polygons) / toplam) if len(metal) > 1 else 1
        uygula(o, "REMESH", mode="VOXEL", voxel_size=VOKSEL, use_smooth_shade=True)
        uygula(o, "SMOOTH", factor=.5, iterations=3)
        me = o.data; ince = me.copy(); N, K = dizi(ince.vertices, "normal", 3), egrilik(ince)
        hedef = UCGEN.get(ad, 45000) * min(1, pay); say = sum(len(p.vertices) - 2 for p in me.polygons)
        if say > hedef: uygula(o, "DECIMATE", ratio=hedef / say)
        me = o.data; agac = kdtree.KDTree(len(ince.vertices))
        for i, p in enumerate(dizi(ince.vertices, "co", 3)): agac.insert(p, i)
        agac.balance(); es = np.array([agac.find(v.co)[1] for v in me.vertices])
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(N[es])
        g = me.attributes.new("eg", "FLOAT", "POINT"); g.data.foreach_set("value", K[es].astype(np.float32))
    # girinti gölgesi: Cycles köşe rengine pişirir
    sc.render.engine = "CYCLES"; pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.refresh_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = "GPU"; sc.cycles.samples = 96; sc.world.light_settings.distance = 5.0; sc.render.bake.target = "VERTEX_COLORS"
    for o in metal:
        me = o.data; c = me.color_attributes.new("Kir", "FLOAT_COLOR", "POINT"); me.color_attributes.active_color = c; me.color_attributes.render_color_index = me.color_attributes.find("Kir")
        sec(o); bpy.ops.object.bake(type="AO"); me = o.data; c = me.color_attributes["Kir"]
        a = dizi(c.data, "color", 4)[:, 0]; g = dizi(me.attributes["eg"].data, "value", 1) if "eg" in me.attributes else np.zeros(len(a))
        olc = max(np.percentile(np.abs(g), 96), 1e-6); son = np.ones((len(a), 4), np.float32); son[:, 0] = np.clip(a, 0, 1); son[:, 1] = np.clip(.5 + .5 * g / olc, 0, 1); son[:, 2] = 0
        c.data.foreach_set("color", son.ravel())
        if "eg" in me.attributes: me.attributes.remove(me.attributes["eg"])
        print("AO", ad, o.name, "ort", round(float(a.mean()), 3), "min", round(float(a.min()), 3))
    for o in parca: o.data.transform(Matrix.Scale(.001, 4))
    bpy.ops.object.select_all(action="DESELECT")
    for o in parca: o.select_set(True)
    out = os.path.join(CIKTI, ad + ".glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_normals=True, export_texcoords=False,
        export_vertex_color="ACTIVE", export_cameras=False, export_lights=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
        export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_color_quantization=8)
    print("SONUC", ad, "| üçgen", sum(len(p.vertices) - 2 for o in parca for p in o.data.polygons), "| GLB", os.path.getsize(out) // 1024, "KB |", round(time.time() - t0, 1), "sn")

if __name__ == "__main__":
    ist = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sorted(os.path.basename(f)[:-6] for f in glob.glob(os.path.join(HERE, "*.blend")))
    for ad in ist:
        if ad not in HARIC: isle(ad)
