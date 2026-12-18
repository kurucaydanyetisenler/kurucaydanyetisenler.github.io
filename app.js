(() => {
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const WA = "https://wa.me/905378503993?text=";

  const ledger = document.getElementById("ledger");
  const chipsEl = document.getElementById("chips");
  const q = document.getElementById("q");
  const onlyAvail = document.getElementById("onlyAvail");
  const countEl = document.getElementById("count");

  let videolar = [];
  let kategori = "Tümü";

  const norm = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");

  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    }
    kids.flat().forEach((c) => c && n.append(c));
    return n;
  };

  function chips(kategoriler) {
    ["Tümü", ...kategoriler].forEach((k) => {
      const b = el("button", { class: "chip", type: "button", "aria-pressed": String(k === kategori), text: k });
      b.addEventListener("click", () => {
        kategori = k;
        chipsEl.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.textContent === k)));
        render();
      });
      chipsEl.append(b);
    });
  }

  function closeAll() {
    ledger.querySelectorAll(".entry.open").forEach((e) => {
      e.classList.remove("open");
      e.querySelector(".row").setAttribute("aria-expanded", "false");
      e.querySelector(".player")?.remove();
    });
  }

  function entry(v) {
    const d = new Date(v.tarih + "T12:00:00");
    const lost = !v.drive;
    const meta = el("p", { class: "meta" },
      el("span", { class: "tag", text: v.kategori }),
      v.sure ? el("span", { text: v.sure }) : null,
      el("span", { text: d.toLocaleDateString("tr-TR", { weekday: "long" }) })
    );
    const dateEl = el("span", { class: "date" },
      el("b", { text: String(d.getDate()) }),
      el("small", { text: AYLAR[d.getMonth()] })
    );
    const titleWrap = el("span", {}, el("span", { class: "title", text: v.baslik }), meta);

    const wrap = el("article", { class: "entry" + (lost ? " lost" : "") });

    if (lost) {
      const ask = el("a", {
        class: "lost-note",
        href: WA + encodeURIComponent(`Merhaba, "${v.baslik}" (${d.toLocaleDateString("tr-TR")}) videosu bende var.`),
        rel: "noopener",
        text: "Kayıp: sizde var mı?"
      });
      wrap.append(el("div", { class: "row" }, dateEl, titleWrap, ask));
      return wrap;
    }

    const row = el("button", { class: "row", type: "button", "aria-expanded": "false" },
      dateEl, titleWrap, el("span", { class: "play", "aria-hidden": "true" }));
    row.setAttribute("aria-label", `${v.baslik}, ${d.toLocaleDateString("tr-TR")}. İzle`);
    row.addEventListener("click", () => {
      const wasOpen = wrap.classList.contains("open");
      closeAll();
      if (wasOpen) return;
      wrap.classList.add("open");
      row.setAttribute("aria-expanded", "true");
      const src = `https://drive.google.com/file/d/${encodeURIComponent(v.drive)}/preview`;
      wrap.append(el("div", { class: "player" },
        el("div", { class: "frame" },
          el("iframe", { src, title: v.baslik, allow: "autoplay; fullscreen", allowfullscreen: "", loading: "lazy" })),
        el("p", {}, "Video açılmazsa ",
          el("a", { href: `https://drive.google.com/file/d/${encodeURIComponent(v.drive)}/view`, rel: "noopener", text: "Google Drive'da izleyin" }), ".")
      ));
    });
    wrap.append(row);
    return wrap;
  }

  function render() {
    const term = norm(q.value.trim());
    const list = videolar
      .filter((v) => kategori === "Tümü" || v.kategori === kategori)
      .filter((v) => !onlyAvail.checked || v.drive)
      .filter((v) => !term || norm(`${v.baslik} ${v.kategori} ${v.tarih}`).includes(term))
      .sort((a, b) => b.tarih.localeCompare(a.tarih));

    ledger.replaceChildren();
    const avail = list.filter((v) => v.drive).length;
    countEl.textContent = list.length
      ? `${list.length} video, ${avail} tanesi izlenebilir.`
      : "";

    if (!list.length) {
      const reset = el("button", { type: "button", text: "Aramayı temizle" });
      reset.addEventListener("click", () => { q.value = ""; onlyAvail.checked = false; render(); q.focus(); });
      ledger.append(el("p", { class: "empty" }, "Bu aramaya uyan video yok. ", reset, " ya da başka bir kategori seçin."));
      return;
    }

    const byYear = new Map();
    list.forEach((v) => {
      const y = v.tarih.slice(0, 4);
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y).push(v);
    });
    for (const [y, vs] of byYear) {
      ledger.append(el("div", { class: "year" }, el("h2", { text: y }), el("span", { text: `${vs.length} video` })));
      vs.forEach((v) => ledger.append(entry(v)));
    }
  }

  q.addEventListener("input", render);
  onlyAvail.addEventListener("change", render);

  fetch("videolar.json", { cache: "no-cache" })
    .then((r) => r.json())
    .then((data) => {
      videolar = data.videolar;
      chips(data.kategoriler);
      render();
    })
    .catch(() => {
      ledger.append(el("p", { class: "empty", text: "Video listesi yüklenemedi. Sayfayı yenileyin." }));
    });
})();
