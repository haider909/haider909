// A stateful mock of the Photoshop UXP API, for tests and the browser preview.
// It keeps a real layer tree, a selection, modal scopes and history states
// (suspendHistory/resumeHistory, step back/forward), and it throws where
// Photoshop would refuse: changes outside a modal scope, a filter on an
// adjustment layer, Levels on a Smart Object, setting curves on a hue/sat
// layer, an unknown descriptor…
(function (root) {
  "use strict";
  function makeMockPS(opt) {
    opt = opt || {};
    let nextId = 1, nextHs = 1, inModal = false, suspended = null;
    const listeners = [];
    const W = opt.width || 3000, H = opt.height || 2000;
    const calls = [];

    const doc = {
      id: 101, title: opt.title || "Dusk.jpg", width: W, height: H, mode: "RGBColorMode", bitsPerChannel: "bitDepth16",
      layers: [], _active: [], selection: null, states: [], hsIdx: 0,
      get activeLayers() { return this._active.filter((l) => alive(l)); },
      get historyStates() { return this.states.map((s) => ({ id: s.id, name: s.name })); },
      get activeHistoryState() { const s = this.states[this.hsIdx]; return { id: s.id, name: s.name }; },
      async createLayerGroup(o) {
        touch("New Group from Layers");
        const list = (o.fromLayers || []).slice();
        const g = mk({ name: o.name || "Group", kind: "group", layers: [], blendMode: "passThrough" });
        if (!list.length) { insertAbove(g, doc._active[0] || null); return g; }
        // the group takes the place of the topmost layer
        const sib = siblings(list[0]);
        const sorted = list.slice().sort((a, b) => siblings(a).indexOf(a) - siblings(b).indexOf(b));
        const top = sorted[0];
        const arr = siblings(top), at = arr.indexOf(top);
        arr.splice(at, 0, g); g._parent = top._parent;
        for (const l of sorted) { detach(l); g.layers.push(l); l._parent = g; }
        void sib;
        doc._active = [g];
        return g;
      }
    };

    /* ---------- layers ---------- */
    function mk(o) {
      const l = Object.create(LayerProto);
      l._ = Object.assign({ name: "Layer", visible: true, opacity: 100, blendMode: "normal" }, pick(o, ["name", "visible", "opacity", "blendMode"]));
      Object.assign(l, { id: nextId++, kind: "pixel", layers: null, isBackgroundLayer: false, settings: null, mask: null, smartFilters: [], pixels: [], chan: null, blendIf: null, label: null, contents: null, flipped: false, _parent: null,
        bounds: { left: 0, top: 0, right: W, bottom: H } }, omit(o, ["name", "visible", "opacity", "blendMode"]));
      if (l.layers) for (const k of l.layers) k._parent = l;
      return l;
    }
    const pick = (o, ks) => { const r = {}; for (const k of ks) if (o && k in o) r[k] = o[k]; return r; };
    const omit = (o, ks) => { const r = {}; for (const k in o || {}) if (ks.indexOf(k) < 0) r[k] = o[k]; return r; };
    const LayerProto = {
      get name() { return this._.name; }, set name(v) { if (v !== this._.name) { touch("Rename"); this._.name = String(v); } },
      get visible() { return this._.visible; }, set visible(v) { if (!!v !== this._.visible) { touch(v ? "Show Layer" : "Hide Layer"); this._.visible = !!v; } },
      get opacity() { return this._.opacity; }, set opacity(v) { if (!(v >= 0 && v <= 100)) throw new Error("opacity out of range: " + v); if (v !== this._.opacity) { touch("Opacity"); this._.opacity = v; } },
      get blendMode() { return this._.blendMode; }, set blendMode(v) { if (!v) throw new Error("bad blend mode"); if (v !== this._.blendMode) { touch("Blending Change"); this._.blendMode = v; } },
      get parent() { return this._parent; },
      async move(rel, where) {
        if (!alive(this) || !alive(rel)) throw new Error("move: layer is gone");
        if (rel === this) throw new Error("move: relative to itself");
        if (this.layers && contains(this, rel)) throw new Error("move: into itself");
        touch("Move");
        detach(this);
        if (where === "placeInside") { if (!rel.layers) throw new Error("PLACEINSIDE needs a group"); rel.layers.unshift(this); this._parent = rel; return; }
        const arr = siblings(rel), i = arr.indexOf(rel);
        arr.splice(where === "placeBefore" ? i : i + 1, 0, this);
        this._parent = rel._parent;
      },
      async delete() { if (!alive(this)) throw new Error("delete: layer is gone"); touch("Delete Layer"); detach(this); doc._active = doc._active.filter((x) => x !== this && alive(x)); },
      async translate(dx, dy) { if (!isFinite(dx) || !isFinite(dy)) throw new Error("translate: NaN"); touch("Move"); const b = this.bounds; this.bounds = { left: b.left + dx, right: b.right + dx, top: b.top + dy, bottom: b.bottom + dy }; },
      async scale(fx, fy) {
        if (!(fx > 0 && fy > 0)) throw new Error("scale: bad factor"); touch("Free Transform");
        const b = this.bounds, cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2, w = ((b.right - b.left) * fx) / 200, h = ((b.bottom - b.top) * fy) / 200;
        this.bounds = { left: cx - w, right: cx + w, top: cy - h, bottom: cy + h };
      },
      async rasterize() { if (this.kind !== "smartObject" && this.kind !== "text") throw new Error("rasterize: nothing to rasterize"); touch("Rasterize"); this.kind = "pixel"; this.pixels = this.pixels.concat(this.smartFilters); this.smartFilters = []; }
    };
    const siblings = (l) => (l._parent ? l._parent.layers : doc.layers);
    function detach(l) { const a = siblings(l), i = a.indexOf(l); if (i >= 0) a.splice(i, 1); l._parent = null; }
    function walk(list, fn) { for (const l of list) { fn(l); if (l.layers) walk(l.layers, fn); } }
    function alive(l) { let ok = false; walk(doc.layers, (x) => { if (x === l) ok = true; }); return ok; }
    function contains(g, l) { let ok = false; walk(g.layers || [], (x) => { if (x === l) ok = true; }); return ok; }
    function byId(id) { let r = null; walk(doc.layers, (x) => { if (x.id === id) r = x; }); return r; }
    function insertAbove(l, ref) {
      if (!ref) { doc.layers.unshift(l); l._parent = null; return; }
      const a = siblings(ref); a.splice(a.indexOf(ref), 0, l); l._parent = ref._parent;
    }
    const active = () => { const a = doc.activeLayers; if (!a.length) throw new Error("No layer is selected"); return a[0]; };

    /* ---------- history ---------- */
    function ser(list) {
      return list.map((l) => ({ id: l.id, _: Object.assign({}, l._), kind: l.kind, isBackgroundLayer: l.isBackgroundLayer, settings: l.settings, mask: l.mask, smartFilters: l.smartFilters.slice(), pixels: l.pixels.slice(),
        chan: l.chan, blendIf: l.blendIf, label: l.label, contents: l.contents, flipped: l.flipped, bounds: Object.assign({}, l.bounds), layers: l.layers ? ser(l.layers) : null }));
    }
    function deser(list, parent) {
      return list.map((o) => {
        const l = Object.create(LayerProto);
        Object.assign(l, JSON.parse(JSON.stringify(Object.assign({}, o, { layers: null }))));
        l._parent = parent;
        l.layers = o.layers ? deser(o.layers, l) : null;
        return l;
      });
    }
    const snapshot = () => JSON.parse(JSON.stringify({ layers: ser(doc.layers), sel: doc.selection, act: doc._active.filter(alive).map((l) => l.id) }));
    function restore(s) {
      doc.layers = deser(s.layers, null);
      doc.selection = s.sel;
      doc._active = s.act.map(byId).filter(Boolean);
    }
    function pushState(name) {
      doc.states = doc.states.slice(0, doc.hsIdx + 1);
      doc.states.push({ id: nextHs++, name, snap: snapshot() });
      doc.hsIdx = doc.states.length - 1;
      if (doc.states.length > (opt.historyLimit || 50)) { doc.states.shift(); doc.hsIdx--; }
    }
    function touch(op) {
      if (!inModal) throw new Error("Photoshop refused '" + op + "': the document can only be changed inside executeAsModal");
      if (suspended) suspended.dirty = true;
      else pushState(op);
    }
    function goHistory(i) {
      if (i < 0 || i >= doc.states.length) return false;
      doc.hsIdx = i;
      restore(doc.states[i].snap);
      return true;
    }

    /* ---------- batchPlay ---------- */
    const ADJ_KIND = { curves: "curves", exposure: "exposure", colorBalance: "colorBalance", hueSaturation: "hueSaturation", vibrance: "vibrance", channelMixer: "channelMixer", invert: "invert", gradientMapClass: "gradientMap", levels: "levels" };
    function needPixels(what) {
      const l = active();
      if (l.kind === "group" || ADJ_KIND[l.kind] || l.kind === "solidColor") throw new Error(what + ": the selected layer has no pixels (" + l.kind + ")");
      return l;
    }
    function filter(d) {
      const l = needPixels(d._obj);
      touch(d._obj);
      if (l.kind === "smartObject") l.smartFilters.push(d._obj); else l.pixels.push(d._obj);
    }
    function maskIfSelection(l) { if (doc.selection) l.mask = doc.selection; }
    async function play(d) {
      calls.push(d._obj);
      const t = d._target && d._target[0];
      switch (d._obj) {
        case "select": {
          if (t._ref === "historyState") {
            if (!inModal) throw new Error("history step outside modal");
            const i = doc.hsIdx + (t._value === "previous" ? -1 : 1);
            goHistory(i);
            return {};
          }
          if (t._ref === "channel") return {};
          const l = byId(t._id);
          if (!l) throw new Error("select: no layer " + t._id);
          if (d.selectionModifier) { if (doc._active.indexOf(l) < 0) doc._active.push(l); }
          else doc._active = [l];
          return {};
        }
        case "make": {
          if (d.new && d.new._class === "channel") {
            const l = active();
            if (!doc.selection) throw new Error("mask from selection: nothing selected");
            touch("Add Layer Mask"); l.mask = doc.selection; return {};
          }
          const ref = t._ref;
          touch("Make " + ref);
          const anchor = doc.activeLayers[0] || null;
          let l;
          if (ref === "layer") l = mk({ name: (d.using && d.using.name) || "Layer " + nextId });
          else if (ref === "layerSection") l = mk({ name: (d.using && d.using.name) || "Group", kind: "group", layers: [], blendMode: "passThrough" });
          else if (ref === "adjustmentLayer") {
            const ty = d.using.type;
            if (!ADJ_KIND[ty._obj]) throw new Error("make: unknown adjustment " + ty._obj);
            l = mk({ name: ty._obj, kind: ADJ_KIND[ty._obj], settings: ty });
            maskIfSelection(l);
          } else if (ref === "contentLayer") {
            if (d.using.type._obj !== "solidColorLayer") throw new Error("make: bad content layer");
            l = mk({ name: "Color Fill", kind: "solidColor", settings: d.using.type });
            maskIfSelection(l);
          } else throw new Error("make: unknown target " + ref);
          insertAbove(l, anchor);
          doc._active = [l];
          return {};
        }
        case "set": {
          if (t._ref === "channel" && t._property === "selection") {
            const to = d.to;
            doc.selection = to._value === "none" ? null : to._value === "allEnum" ? "all" : to._obj;
            if (to._obj === "rectangle" || to._obj === "ellipse") {
              for (const k of ["top", "left", "bottom", "right"]) if (!isFinite(to[k]._value)) throw new Error("selection: NaN");
            }
            return {};
          }
          if (t._ref === "adjustmentLayer") {
            const l = active();
            const want = ADJ_KIND[d.to._obj];
            if (!want || want !== l.kind) throw new Error("set: " + d.to._obj + " settings on a " + l.kind + " layer");
            checkAdj(d.to);
            touch("Modify " + l.kind);
            l.settings = d.to; return {};
          }
          if (t._ref === "contentLayer") {
            const l = active();
            if (l.kind !== "solidColor") throw new Error("set: solid color on a " + l.kind + " layer");
            touch("Modify Fill"); l.settings = d.to; return {};
          }
          if (t._ref === "layer") {
            const l = t._id != null ? byId(t._id) : active();
            if (!l) throw new Error("set: no layer");
            touch("Layer Style");
            const to = d.to;
            if (to.channelRestrictions) l.chan = to.channelRestrictions.map((c) => c._value);
            if (to.blendRange) l.blendIf = to.blendRange[0];
            if (to.color) l.label = to.color._value;
            if (to.mode) l._.blendMode = to.mode._value;
            return {};
          }
          throw new Error("set: unknown target " + JSON.stringify(t));
        }
        case "duplicate": {
          const src = active();
          touch("Duplicate");
          const clone = (o, parent) => {
            const data = JSON.parse(JSON.stringify(Object.assign({}, o, { layers: null, _parent: null, _: null })));
            delete data.id; delete data._parent; delete data._; delete data.layers;
            const c = mk(Object.assign(data, JSON.parse(JSON.stringify(o._))));
            c._parent = parent;
            if (o.layers) c.layers = o.layers.map((k) => clone(k, c));
            return c;
          };
          const c = clone(src, null);
          if (d.name) c._.name = d.name;
          c.isBackgroundLayer = false;
          insertAbove(c, src);
          doc._active = [c];
          return {};
        }
        case "newPlacedLayer": {
          const sel = doc.activeLayers;
          if (!sel.length) throw new Error("Convert to Smart Object: nothing selected");
          touch("Convert to Smart Object");
          const sorted = sel.slice();
          const top = sorted[0];
          const so = mk({ name: top.isBackgroundLayer ? "Layer 0" : top.name, kind: "smartObject", contents: ser(sel) });
          insertAbove(so, top);
          for (const l of sel) detach(l);
          doc._active = [so];
          return {};
        }
        case "rasterizeLayer": { const l = active(); await l.rasterize(); return {}; }
        case "mergeLayersNew": {
          const g = active();
          if (!g.layers) throw new Error("merge: select a group");
          touch("Merge Group");
          const m = mk({ name: g.name, kind: "pixel", pixels: ["merged"] });
          insertAbove(m, g); detach(g);
          doc._active = [m];
          return {};
        }
        case "mergeVisible": { touch("Merge Visible"); const m = mk({ name: "Merged", kind: "pixel" }); insertAbove(m, doc.activeLayers[0]); doc._active = [m]; return {}; }
        case "gaussianBlur": if (!(d.radius._value > 0 && d.radius._value <= 1000)) throw new Error("blur radius " + d.radius._value); filter(d); return {};
        case "addNoise": if (!(d.noise._value > 0 && d.noise._value <= 400)) throw new Error("noise " + d.noise._value); filter(d); return {};
        case "motionBlur": if (!(d.distance._value >= 1 && d.distance._value <= 2000)) throw new Error("motion " + d.distance._value); filter(d); return {};
        case "ripple": filter(d); return {};
        case "levels": {
          const l = needPixels("levels");
          if (l.kind === "smartObject") throw new Error("Levels: the Smart Object must be rasterized first");
          const a = d.adjustment[0];
          if (!(a.input[0] >= 0 && a.input[1] <= 255 && a.input[0] < a.input[1])) throw new Error("levels input " + a.input);
          touch("Levels"); l.pixels.push("levels"); return {};
        }
        case "fill": {
          const l = needPixels("fill");
          if (l.kind === "smartObject") throw new Error("Fill: Smart Objects can't be filled");
          touch("Fill"); l.pixels.push("fill"); return {};
        }
        case "feather": if (!doc.selection) throw new Error("feather: no selection"); if (!(d.radius._value > 0 && d.radius._value <= 1000)) throw new Error("feather radius"); touch("Feather"); return {};
        case "inverse": if (!doc.selection) throw new Error("inverse: no selection"); touch("Inverse"); doc.selection = "inverse:" + doc.selection; return {};
        case "flip": { const l = byId(active().id); touch("Flip Layer"); l.flipped = !l.flipped; return {}; }
        case "transform": touch("Transform"); return {};
        case "placedLayerEditContents": if (active().kind !== "smartObject") throw new Error("not a smart object"); return {};
        default: throw new Error("mock batchPlay: unknown command " + d._obj);
      }
    }
    function checkAdj(to) {
      const bad = (v) => typeof v !== "number" || !isFinite(v);
      if (to._obj === "curves") for (const a of to.adjustment) {
        let last = -1;
        for (const p of a.curve) { if (bad(p.horizontal) || bad(p.vertical) || p.horizontal <= last || p.vertical < 0 || p.vertical > 255) throw new Error("bad curve " + JSON.stringify(a.curve)); last = p.horizontal; }
        if (a.curve.length < 2 || a.curve.length > 16) throw new Error("curve points: " + a.curve.length);
      }
      if (to._obj === "colorBalance") for (const k of ["shadowLevels", "midtoneLevels", "highlightLevels"]) if (to[k].some((v) => bad(v) || v < -100 || v > 100 || v !== Math.round(v))) throw new Error("color balance " + k);
      if (to._obj === "hueSaturation") for (const a of to.adjustment) {
        if (bad(a.hue) || bad(a.saturation) || bad(a.lightness) || Math.abs(a.hue) > 180 || Math.abs(a.saturation) > 100 || Math.abs(a.lightness) > 100) throw new Error("hue/sat " + JSON.stringify(a));
      }
      if (to._obj === "exposure" && (bad(to.exposure) || Math.abs(to.exposure) > 20)) throw new Error("exposure");
      if (to._obj === "vibrance" && (bad(to.vibrance) || bad(to.saturation))) throw new Error("vibrance");
    }

    const api = {
      app: { get activeDocument() { return opt.noDoc ? null : doc; } },
      core: {
        async executeAsModal(fn, o) {
          if (inModal) throw new Error("Photoshop is in a modal state");
          inModal = true;
          const ctx = {
            reportProgress() {},
            hostControl: {
              async suspendHistory(o2) { if (suspended) throw new Error("already suspended"); suspended = { name: o2.name, snap: snapshot(), dirty: false }; return 1; },
              async resumeHistory(id, commit) {
                const s = suspended; suspended = null;
                if (!s) throw new Error("not suspended");
                if (!commit) restore(s.snap);
                else if (s.dirty) pushState(s.name);
              }
            }
          };
          try { return await fn(ctx); }
          finally { if (suspended) { restore(suspended.snap); suspended = null; } inModal = false; }
        }
      },
      /* imaging.getPixels: a small synthetic scene lit by opt.light ([r,g,b] multipliers),
         so Auto White Balance has a known answer */
      imaging: opt.noImaging ? undefined : {
        async getPixels(o) {
          if (o.documentID !== doc.id) throw new Error("getPixels: unknown document");
          if (o.layerID != null) { const l = byId(o.layerID); if (!l) throw new Error("getPixels: no layer " + o.layerID); if (l.kind === "group") throw new Error("getPixels: a group has no pixels"); }
          api.pixelReads.push({ layerID: o.layerID == null ? null : o.layerID, inModal });
          const light = opt.light || [1.18, 1, 0.8], w = 96, h = 64, data = new Uint8Array(w * h * 3);
          const pal = [[0.5, 0.5, 0.5], [0.2, 0.2, 0.2], [0.8, 0.8, 0.8], [0.6, 0.25, 0.2], [0.2, 0.4, 0.6], [0.3, 0.5, 0.25]];
          let sd = 11;
          for (let i = 0; i < w * h; i++) {
            const p = pal[Math.floor(((i % w) / w) * pal.length)];
            sd = (sd * 16807) % 2147483647;
            const k = 0.4 + (sd / 2147483647) * 0.9;
            for (let c = 0; c < 3; c++) data[i * 3 + c] = Math.round(255 * Math.pow(Math.min(1, p[c] * k * light[c]), 1 / 2.2));
          }
          let disposed = false;
          return { imageData: { width: w, height: h, components: 3, async getData() { if (disposed) throw new Error("disposed"); return data; }, dispose() { disposed = true; } }, sourceBounds: { left: 0, top: 0, right: W, bottom: H } };
        }
      },
      pixelReads: [],
      action: {
        async batchPlay(list) { const out = []; for (const d of list) out.push(await play(d)); return out; },
        addNotificationListener(ev, fn) { listeners.push(fn); }
      },
      constants: {
        LayerKind: { GROUP: "group", SMARTOBJECT: "smartObject", TEXT: "text", NORMAL: "pixel" },
        ElementPlacement: { PLACEBEFORE: "placeBefore", PLACEAFTER: "placeAfter", PLACEINSIDE: "placeInside" },
        BlendMode: { NORMAL: "normal", SCREEN: "screen", LIGHTEN: "lighten", SOFTLIGHT: "softLight", OVERLAY: "overlay", MULTIPLY: "multiply", COLOR: "color", HUE: "hue", LUMINOSITY: "luminosity", PASSTHROUGH: "passThrough", LINEARDODGE: "linearDodge" },
        AnchorPosition: { MIDDLECENTER: "middleCenter" },
        RasterizeType: { ENTIRELAYER: "entire" }
      }
    };
    /* the starting document: a flat photo on a Background layer */
    const bg = mk({ name: "Background", kind: "pixel", isBackgroundLayer: true });
    doc.layers.push(bg);
    if (opt.extraTop) { const t = mk({ name: "Title", kind: "text" }); doc.layers.unshift(t); }
    doc._active = [opt.extraTop ? doc.layers[1] : bg];
    doc.states.push({ id: nextHs++, name: "Open", snap: snapshot() });

    /* test helpers */
    const tree = (list, ind) => (list || doc.layers).map((l) => (ind || "") + (l.visible ? "" : "(hidden) ") + l.name + " [" + l.kind + (l.mask ? ",mask" : "") + (l._.blendMode !== "normal" && l._.blendMode !== "passThrough" ? "," + l._.blendMode : "") + (l._.opacity !== 100 ? "," + l._.opacity + "%" : "") + "]" + (l.layers ? "\n" + tree(l.layers, (ind || "") + "   ") : "")).join("\n");
    return {
      api, doc, calls, byId, tree: () => tree(),
      userUndo() { inModal = true; goHistory(doc.hsIdx - 1); inModal = false; listeners.forEach((f) => f("select", {})); },
      userRedo() { inModal = true; goHistory(doc.hsIdx + 1); inModal = false; listeners.forEach((f) => f("select", {})); },
      userDo(name, fn) { inModal = true; try { fn(); pushState(name); } finally { inModal = false; } listeners.forEach((f) => f("make", {})); },
      fire() { listeners.forEach((f) => f("select", {})); },
      reopen() { const snap = snapshot(); doc.states = [{ id: nextHs++, name: "Open", snap }]; doc.hsIdx = 0; restore(snap); },
      find(name) { let r = null; walk(doc.layers, (x) => { if (x.name === name) r = x; }); return r; },
      all() { const r = []; walk(doc.layers, (x) => r.push(x)); return r; }
    };
  }
  root.makeMockPS = makeMockPS;
  if (typeof module !== "undefined") module.exports = makeMockPS;
})(typeof window !== "undefined" ? window : globalThis);
