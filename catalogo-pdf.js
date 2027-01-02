// Catálogo en PDF (solo aparece en modo administrador).
// Toma nombre, precio y foto en vivo desde la bodega (mismos datos que ve el cliente).
(function () {
  const JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  const API = "https://apjxqtxxyctytybkkduc.supabase.co/rest/v1/rpc/tienda_catalogo";
  const KEY = "sb_publishable_zHSPfLOo02j4C3SIpxN7oA_m3YdnHcx";

  const COBALT = [29, 78, 216], INK = [17, 24, 39], GRAY = [107, 114, 128], LINE = [229, 231, 235];

  // El orden de las reglas importa: gana la primera que coincide.
  const RULES = [
    ["Sellos O-ring", /^sello oring/],
    ["Forja y ornamentación", /^(buje (barril|bolillo|florero)|escudo |[oó]valo|lanza |piña |dalia|girasol|flor |manzanilla|cinco puntas|alas de|hoja |curva |poma )/],
    ["Cintas de señalización", /^cinta /],
    ["Rejillas, soscos y sifones", /rejilla (sif|sosco|cafetera|contemp|vent)|sosco|^sif[oó]n|tragante/],
    ["Empaques, bujes y válvulas de pozuelo", /^empaque|^bujes|v[aá]lvula pozuelo|^moneda|^chupa/],
    ["Baño y grifería", /ducha|h20 stop|lavam|lavapl|tanque|herraje de dos|portapapel|tapa hueco/],
    ["Plomería y PVC", /^adap|^codo|uni[oó]n|^te |^niple|llave bola|cheque|granada|inserto|redu|racor|tap[oó]n (liso|macho)/],
    ["Soportes y cortineros", /cortinero|^soporte (\d|molino)|pied de amigo/],
    ["Rodachines y poleas", /rodachin|rin trailer|^polea/],
    ["Cerrajería, manijas y herrajes", /manija|resorte|^bot[oó]n|pasador|bisagra|bocallave|bollave|pechero|portachapa|gosne|^hd |^letra|^numero|^pi[ñn]a|guion|escudos/],
    ["Estufas, fogón y planchas", /quemador|perillas|compuerta|^plana|plancha|pozuelo (cobre|combinado)/],
    ["Herramientas y agro", /hacha|cincel|patecabra|recat|sembrador|arrancador|bicheroqui|busarda|camisa|cinturon|despulp|llana|media ca|chipote/],
    ["Hogar, plásticos y eléctricos", /./],
  ];

  const sectionOf = (name) => RULES.find((r) => r[1].test(name.toLowerCase()))[0];

  // Los nombres escritos TODO EN MAYÚSCULAS se ven mejor con mayúscula solo al inicio.
  function pretty(name) {
    const n = String(name).trim().replace(/\s+/g, " ");
    if (n.replace(/\(x\d+\)/g, "") !== n.replace(/\(x\d+\)/g, "").toUpperCase()) return n;
    const t = n.toLowerCase().replace(/\b(pvc|r1|r2|h20)\b/g, (w) => w.toUpperCase());
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  const money = (v) => "$ " + Math.round(Number(v)).toLocaleString("es-CO");

  function loadJsPdf() {
    if (window.jspdf) return Promise.resolve();
    return new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = JSPDF_URL;
      s.onload = ok;
      s.onerror = () => { s.remove(); fail(new Error("No se pudo cargar el generador de PDF. Revisa tu conexión.")); };
      document.head.appendChild(s);
    });
  }

  // La foto se convierte a JPG cuadrado (jsPDF no admite bien WEBP).
  function loadPhoto(url) {
    return new Promise((ok) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const S = 420, c = document.createElement("canvas");
          c.width = c.height = S;
          const g = c.getContext("2d");
          g.fillStyle = "#fff";
          g.fillRect(0, 0, S, S);
          const k = Math.min(S / img.width, S / img.height);
          g.drawImage(img, (S - img.width * k) / 2, (S - img.height * k) / 2, img.width * k, img.height * k);
          ok(c.toDataURL("image/jpeg", 0.82));
        } catch (e) { ok(null); }
      };
      img.onerror = () => ok(null);
      // Las fotos propias se piden al mismo sitio que está abierto.
      img.src = url.replace(/^https:\/\/aura-luxe-store\.vercel\.app\//, location.origin + "/");
    });
  }

  async function fetchProducts() {
    const res = await fetch(API, {
      method: "POST", cache: "no-store", body: "{}",
      headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("No se pudo leer la bodega (" + res.status + ").");
    return (await res.json()).filter((p) => Number(p.sale_price_vat) > 0);
  }

  function cover(doc, total, date) {
    doc.setFillColor(...INK); doc.rect(0, 0, 210, 297, "F");
    doc.setDrawColor(...COBALT);
    [[92, 7], [70, 5], [50, 3]].forEach(([r, w]) => { doc.setLineWidth(w); doc.circle(190, 55, r, "S"); });
    doc.setFillColor(...COBALT); doc.rect(20, 150, 22, 2.5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal").setFontSize(15).text("Distribuciones", 20, 166);
    doc.setFont("helvetica", "bold").setFontSize(54).text("Alumax JT", 20, 186);
    doc.setFont("helvetica", "normal").setFontSize(20).text("Catálogo de productos", 20, 200);
    doc.setFontSize(11).setTextColor(190, 196, 208);
    doc.text("Empaques, O-rings, PVC, herrajes y ferretería al por mayor", 20, 210);
    doc.text(total + " productos  ·  Precios en pesos colombianos  ·  " + date, 20, 270);
    doc.text("aura-luxe-store.vercel.app", 20, 278);
    doc.link(20, 273, 60, 7, { url: "https://aura-luxe-store.vercel.app" });
  }

  function pageFrame(doc, section, page, date) {
    doc.setFillColor(...COBALT); doc.rect(12, 11, 3, 9, "F");
    doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(...INK).text(section, 19, 18);
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...GRAY);
    doc.text("Alumax JT", 198, 18, { align: "right" });
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(12, 284, 198, 284);
    doc.text("Precios vigentes al " + date + ", sujetos a cambio", 12, 289);
    doc.text(String(page), 198, 289, { align: "right" });
  }

  function card(doc, p, photo, x, y, w, h) {
    doc.setDrawColor(...LINE).setLineWidth(0.3).setFillColor(255, 255, 255).roundedRect(x, y, w, h, 3, 3, "FD");
    const side = 39;
    if (photo) {
      doc.addImage(photo, "JPEG", x + (w - side) / 2, y + 2, side, side, p.image_url, "FAST");
    } else {
      doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...GRAY).text("Foto próximamente", x + w / 2, y + 23, { align: "center" });
    }
    doc.setFont("helvetica", "normal").setTextColor(...INK);
    let size = 10, lines;
    do { doc.setFontSize(size); lines = doc.splitTextToSize(pretty(p.name), w - 6); size -= 0.5; } while (lines.length > 3 && size >= 7);
    doc.text(lines.slice(0, 3), x + w / 2, y + 45, { align: "center", lineHeightFactor: 1.15 });
    doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...COBALT);
    doc.text(money(p.sale_price_vat), x + w / 2, y + h - 3, { align: "center" });
  }

  async function generate(includeNoPhoto, progress) {
    progress("Cargando productos…");
    const [products] = await Promise.all([fetchProducts(), loadJsPdf()]);

    const photos = new Map();
    const urls = [...new Set(products.map((p) => p.image_url).filter(Boolean))];
    for (let i = 0; i < urls.length; i += 8) {
      progress("Preparando fotos… " + Math.min(i + 8, urls.length) + " de " + urls.length);
      const batch = urls.slice(i, i + 8);
      const data = await Promise.all(batch.map(loadPhoto));
      batch.forEach((u, k) => photos.set(u, data[k]));
    }
    const failed = [...photos.values()].filter((v) => !v).length;

    const list = products.filter((p) => includeNoPhoto || photos.get(p.image_url));
    if (!list.length) throw new Error("No hay productos para incluir.");

    progress("Armando el PDF…");
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true });
    const date = new Date().toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
    cover(doc, list.length, date);

    const sections = RULES.map((r) => [r[0], list.filter((p) => sectionOf(p.name) === r[0])
      .sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }))]).filter((s) => s[1].length);

    // Índice (página 2), con enlaces a cada sección
    const PER = 12;
    let next = 3;
    doc.addPage();
    doc.setFont("helvetica", "bold").setFontSize(26).setTextColor(...INK).text("Contenido", 20, 35);
    doc.setFillColor(...COBALT); doc.rect(20, 41, 18, 2, "F");
    sections.forEach(([title, items], i) => {
      const y = 62 + i * 14;
      doc.setFont("helvetica", "normal").setFontSize(13).setTextColor(...INK).text(title, 20, y);
      doc.setFontSize(9).setTextColor(...GRAY).text(items.length + (items.length === 1 ? " producto" : " productos"), 20, y + 5);
      doc.setFontSize(13).setTextColor(...COBALT).text(String(next), 190, y, { align: "right" });
      doc.link(20, y - 6, 170, 12, { pageNumber: next });
      doc.setDrawColor(...LINE).setLineWidth(0.3).line(20, y + 8, 190, y + 8);
      next += Math.ceil(items.length / PER);
    });

    let page = 2;
    const w = 60, h = 62, gx = 3, gy = 3;
    sections.forEach(([title, items]) => {
      items.forEach((p, i) => {
        const pos = i % PER;
        if (pos === 0) { doc.addPage(); page += 1; pageFrame(doc, title, page, date); }
        card(doc, p, photos.get(p.image_url), 12 + (pos % 3) * (w + gx), 24 + Math.floor(pos / 3) * (h + gy), w, h);
      });
    });

    doc.save("Catalogo Alumax JT " + new Date().toLocaleDateString("sv-SE") + ".pdf");
    return { total: list.length, failed: failed };
  }

  function openDialog() {
    if (typeof app === "undefined" || !app.isAdmin() || document.getElementById("pdf-dialog")) return;
    const box = document.createElement("div");
    box.id = "pdf-dialog";
    box.style.cssText = "position:fixed;inset:0;z-index:80;background:rgba(2,6,23,.65);display:flex;align-items:center;justify-content:center;padding:16px";
    box.innerHTML =
      '<div style="background:#fff;border-radius:20px;padding:24px;width:100%;max-width:380px;color:#111827">' +
      '<h3 style="font-size:18px;font-weight:800;margin-bottom:6px">Descargar catálogo en PDF</h3>' +
      '<p style="font-size:13px;color:#6b7280;margin-bottom:16px">Con fotos, nombres y precios actuales.</p>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:16px"><input type="checkbox" id="pdf-all"> Incluir también los productos sin foto</label>' +
      '<p id="pdf-status" role="status" style="font-size:12px;color:#1d4ed8;min-height:18px;margin-bottom:10px"></p>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end">' +
      '<button type="button" id="pdf-close" class="ax-chip">Cerrar</button>' +
      '<button type="button" id="pdf-go" class="ax-btn ax-btn--blue">Generar PDF</button></div></div>';
    document.body.appendChild(box);

    const status = box.querySelector("#pdf-status");
    const go = box.querySelector("#pdf-go");
    box.querySelector("#pdf-close").onclick = () => box.remove();
    go.onclick = async () => {
      go.disabled = true;
      try {
        const r = await generate(box.querySelector("#pdf-all").checked, (t) => { status.textContent = t; });
        status.textContent = "Listo: " + r.total + " productos. Revisa tus descargas." +
          (r.failed ? " No se pudieron cargar " + r.failed + " fotos." : "");
      } catch (e) {
        status.textContent = e.message;
      }
      go.disabled = false;
    };
  }

  window.catalogoPdf = { open: openDialog };
})();
