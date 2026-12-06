/* =====================================================================
   ACTION TABLE
   ===================================================================== */
RG.ACTIONS = {
    autofit:  { label: "Auto-Fit Type",      fn: tAutoFit },
    refit:    { label: "Re-Fit",             fn: tRefit },
    layout:   { label: "Smart Layout",       fn: tLayout },
    look:     { label: "Look",               fn: fLook },
    create:   { label: "Create Type",        fn: tCreate },
    grunge:   { label: "Grunge Type",        fn: tGrunge },
    neon:     { label: "Neon Glow Type",     fn: tNeon },
    echo:     { label: "Kinetic Echo",       fn: kEcho },
    smear:    { label: "Motion Smear",       fn: kSmear },
    warp:     { label: "Kinetic Warp",       fn: kWarp },
    rgb:      { label: "RGB Split",          fn: kRGB },
    slice:    { label: "Slice Glitch",       fn: kSlice },
    zoom:     { label: "Zoom Burst",         fn: kZoom },
    grain:    { label: "Film Grain",         fn: fGrain },
    glow:     { label: "Glow + Bloom",       fn: fGlow },
    halation: { label: "Halation",           fn: fHalation },
    clarity:  { label: "Clarity",            fn: fClarity },
    vignette: { label: "Vignette",           fn: fVignette },
    leak:     { label: "Light Leak",         fn: fLeak },
    dust:     { label: "Dust & Scratches",   fn: fDust },
    vhs:      { label: "VHS Lines",          fn: fVHS },
    ca:       { label: "Chromatic Aberration", fn: fCA },
    sharpen:  { label: "Crisp (High Pass)",  fn: fSharpen },
    texture:  { label: "Grunge Texture",     fn: fTexture },
    styles:   { label: "Type Styles",        fn: tStyles },
    placetex: { label: "Place Texture",      fn: fPlaceTexture },
    subject:  { label: "Cut Out Subject",    fn: fSubject },
    opacity:  { label: "Strength",           fn: fOpacity },
    grade:    { label: "Color Grade",        fn: fGrade },
    all:      { label: "RAZOR FINISH",       fn: fAll },
    toggle:   { label: "Before / After",     fn: fToggle, noHistory: true },
    exportjpg:{ label: "Export JPG",         fn: exportJPG, noHistory: true }
};

