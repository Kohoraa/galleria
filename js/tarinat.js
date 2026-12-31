// Tarinat: listaus (tarinat.html) ja lukusivu (tarina.html?tarina=<tag>).
// Otsikot, päivämäärät ja kuvat tulevat tiedostosta tarinat.json ja tekstit
// tiedostoista tekstit/<tag>.md, ks. README.
//
// Tarina on luonnos niin kauan kuin sen "julkaistu" on tyhjä. Luonnokset ja
// keskeneräiset luvut näkyvät vain branchin esikatseluosoitteessa
// (esim. tarinat.kohoraa.pages.dev) ja omalla koneella.
(function () {
  const ESIKATSELU =
    /^[^.]+\.[^.]+\.pages\.dev$/.test(location.hostname) ||
    ["localhost", "127.0.0.1"].includes(location.hostname);

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const pvm = (iso) => {
    const [v, k, p] = String(iso || "").split("-");
    return p ? `${Number(p)}.${Number(k)}.${v}` : "";
  };

  // Kuva on joko polku ("assets/...") tai Cloudinary-kuva
  // ({ "public_id": "...", "format": "jpg" }), joka haetaan sopivan kokoisena.
  function kuvaUrl(kuva, leveys) {
    if (kuva && kuva.public_id) {
      return `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/` +
        `w_${leveys},c_limit,q_auto,f_auto/${kuva.public_id}.${kuva.format || "jpg"}`;
    }
    return String(kuva || "");
  }

  // ---------- Tekstin muotoilu ----------
  // Teksti on tavallista tekstiä, jossa tyhjä rivi erottaa kappaleet.
  // Kappaleen alku määrää tyypin:
  //   "## " väliotsikko   "> " nostolause   "- " luettelo   "1. " numeroitu lista
  //   "![kuvateksti](nimi)" kuva   "Claude: " puhekupla
  // Kappaleen sisällä toimivat **lihavointi**, *kursivointi* ja [linkki](https://...).
  const PUHUJAT = ["Claude"];

  function rivi(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }

  // Teksti kappaleiksi. Peräkkäiset saman puhujan kappaleet tulevat samaan kuplaan.
  function lista(teksti) {
    const tulos = [];
    String(teksti || "").replace(/\r/g, "").split(/\n[ \t]*\n/).map((k) => k.trim()).filter(Boolean).forEach((k) => {
      const puhuja = PUHUJAT.find((p) => k.startsWith(`${p}:`));
      const edellinen = tulos[tulos.length - 1];
      if (!puhuja) tulos.push(k);
      else {
        const sanat = k.slice(puhuja.length + 1).trim();
        if (edellinen && edellinen.puhuja === puhuja) edellinen.teksti += `\n\n${sanat}`;
        else tulos.push({ puhuja, teksti: sanat });
      }
    });
    return tulos;
  }

  // Kuvatarinan teksti jaetaan luvuille "## Otsikko" -rivien mukaan.
  function jaaLuvuille(t, teksti) {
    const osat = {};
    String(teksti || "").replace(/\r/g, "").split(/^## +/m).slice(1).forEach((osa) => {
      const [otsikko, ...loput] = osa.split("\n");
      osat[otsikko.trim().toLowerCase()] = loput.join("\n");
    });
    t.luvut.forEach((l) => { l.teksti = osat[l.otsikko.toLowerCase()] || ""; });
  }

  function kappaleet(teksti, kuvat) {
    return lista(teksti).map((k) => {
      if (k.puhuja) {
        return `<aside class="puhe"><p class="puhuja">${esc(k.puhuja)}</p>${kappaleet(k.teksti, kuvat)}</aside>`;
      }
      if (/^- /.test(k)) return `<ul>${k.split(/\n(?=- )/).map((r) => `<li>${rivi(r.replace(/^- /, ""))}</li>`).join("")}</ul>`;
      if (/^1\. /.test(k)) return `<ol>${k.split(/\n(?=\d+\. )/).map((r) => `<li>${rivi(r.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
      if (k.startsWith("> ")) return `<blockquote>${rivi(k.slice(2))}</blockquote>`;
      if (k.startsWith("## ")) return `<h2>${rivi(k.slice(3))}</h2>`;
      const m = k.match(/^!\[(.*)\]\((.+)\)$/);
      if (m) {
        const kuva = (kuvat || {})[m[2]];
        if (!kuva) return ESIKATSELU ? `<p class="puuttuu">Kuva puuttuu: ${esc(m[2])}</p>` : "";
        return `<figure><img src="${esc(kuvaUrl(kuva.kuva, 1200))}" alt="${esc(kuva.alt)}" loading="lazy" />` +
          (m[1] ? `<figcaption>${rivi(m[1])}</figcaption>` : "") + `</figure>`;
      }
      return `<p>${rivi(k)}</p>`;
    }).join("");
  }

  const tekstit = (t) => [...lista(t.teksti), ...(t.luvut || []).flatMap((l) => lista(l.teksti))]
    .flatMap((k) => (k.puhuja ? lista(k.teksti) : [k]));
  function lukuaika(t) {
    const sanoja = tekstit(t).filter((k) => !k.startsWith("![")).join(" ").split(/\s+/).filter(Boolean).length;
    return `Lukuaika ${Math.max(1, Math.round(sanoja / 200))} min`;
  }

  const luonnosMerkki = (t) => (t.julkaistu ? "" : '<span class="luonnos">Luonnos</span> ');
  const paiva = (t) => (t.julkaistu ? `Julkaistu ${pvm(t.julkaistu)}` : "Ei vielä julkaistu");

  function otsikkotiedot(t) {
    const paivitetty = t.paivitetty && t.paivitetty > t.julkaistu ? ` · Päivitetty ${pvm(t.paivitetty)}` : "";
    const l = t.linkki || {};
    const linkki = /^https:\/\//.test(l.osoite || "")
      ? `<a class="btn-solid" href="${esc(l.osoite)}" target="_blank" rel="noopener">${esc(l.teksti)}</a>` : "";
    return `<p class="aihe">${esc(t.aihe)}</p>
      <h1>${esc(t.otsikko)}</h1>
      ${t.ingressi ? `<p class="ingressi">${rivi(t.ingressi)}</p>` : ""}
      <p class="tiedot">${luonnosMerkki(t)}Risto · ${paiva(t)}${paivitetty} · ${lukuaika(t)}</p>
      ${linkki}`;
  }

  const LOPPU = `<div class="loppu"><a class="btn-link" href="tarinat.html">Kaikki tarinat</a>` +
    `<a class="btn-link" href="ottelut.html">Katso ottelukuvat</a></div>`;
  const PUUTTUU = '<p class="puuttuu">Teksti puuttuu. Tämä kohta näkyy vain esikatselussa.</p>';

  // ---------- Pohjat ----------
  // Uusi pohja lisätään tähän omana funktionaan, ja tarina valitsee sen
  // "layout"-kentällään. Vanhoihin tarinoihin ei tarvitse koskea.
  const POHJAT = {
    lehtijuttu(t, kohde) {
      kohde.innerHTML = `<article class="lehtijuttu">
        ${otsikkotiedot(t)}
        ${t.kansi ? `<figure class="kansi"><img src="${esc(kuvaUrl(t.kansi.kuva, 1400))}" alt="${esc(t.kansi.alt)}" /></figure>` : ""}
        <div class="teksti alku">${kappaleet(t.teksti, t.kuvat) || (ESIKATSELU ? PUUTTUU : "")}</div>
      </article>${LOPPU}`;
    },

    kuvatarina(t, kohde) {
      // Kollaasi näkyy ilman tekstiäkin, muut luvut vasta kun teksti on kirjoitettu.
      const luvut = (t.luvut || []).filter(
        (l) => ESIKATSELU || l.tyyppi === "kollaasi" || lista(l.teksti).length
      );
      const kortit = [t.kansi, ...luvut];
      const ensimmainen = luvut.findIndex((l) => l.tyyppi !== "kollaasi");
      const kortti = (k, i) =>
        `<button class="kortti" data-i="${i}" aria-label="Avaa isona: ${esc(k.alt)}">` +
        `<img src="${esc(kuvaUrl(k.kuva, 1080))}" alt="" width="1080" height="1920"${i > 1 ? ' loading="lazy"' : ""} /></button>`;

      kohde.innerHTML = `<article>
        <header class="avaus"><div>${otsikkotiedot(t)}</div>${kortti(t.kansi, 0)}</header>
        <nav class="sisallys" aria-label="Luvut"><ul>${luvut.map((l) =>
          `<li><a href="#${esc(l.id)}"><img src="${esc(kuvaUrl(l.kuva, 240))}" alt="" loading="lazy" />${esc(l.otsikko)}</a></li>`
        ).join("")}</ul></nav>
        ${luvut.map((l, i) => {
          const kollaasi = l.tyyppi === "kollaasi";
          return `<section class="luku${kollaasi ? " kollaasi" : ""}" id="${esc(l.id)}">
            ${kortti(l, i + 1)}
            <div>
              <h2>${esc(l.otsikko)}</h2>
              <div class="teksti${i === ensimmainen ? " alku" : ""}">${kappaleet(l.teksti, t.kuvat) || (ESIKATSELU && !kollaasi ? PUUTTUU : "")}</div>
              ${kollaasi ? "" : `<button class="ankkuri" data-id="${esc(l.id)}">Kopioi linkki tähän lukuun</button>`}
            </div>
          </section>`;
        }).join("")}
      </article>${LOPPU}`;

      kopioLinkit(t, kohde);
      suurennos(kohde, kortit);
    }
  };

  function kopioLinkit(t, kohde) {
    kohde.addEventListener("click", async (e) => {
      const nappi = e.target.closest(".ankkuri");
      if (!nappi) return;
      const osoite = `${location.origin}/tarina.html?tarina=${encodeURIComponent(t.tag)}#${nappi.dataset.id}`;
      try {
        await navigator.clipboard.writeText(osoite);
        nappi.textContent = "Linkki kopioitu";
      } catch (err) {
        nappi.textContent = osoite;
      }
      setTimeout(() => { nappi.textContent = "Kopioi linkki tähän lukuun"; }, 2500);
    });
  }

  function suurennos(kohde, kortit) {
    const lb = $("lightbox");
    let nyt = 0;
    let avaaja = null;
    let alkuX = null;
    function nayta(i) {
      nyt = (i + kortit.length) % kortit.length;
      $("lb-img").src = kuvaUrl(kortit[nyt].kuva, 1080);
      $("lb-img").alt = kortit[nyt].alt || "";
    }
    function sulje() {
      lb.classList.remove("is-open");
      if (avaaja) avaaja.focus({ preventScroll: true });
    }
    kohde.addEventListener("click", (e) => {
      const k = e.target.closest(".kortti");
      if (!k) return;
      avaaja = k;
      nayta(Number(k.dataset.i));
      lb.classList.add("is-open");
      $("lb-close").focus();
    });
    $("lb-close").addEventListener("click", sulje);
    $("lb-prev").addEventListener("click", () => nayta(nyt - 1));
    $("lb-next").addEventListener("click", () => nayta(nyt + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) sulje(); });
    lb.addEventListener("touchstart", (e) => {
      alkuX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (alkuX === null) return;
      const dx = e.changedTouches[0].clientX - alkuX;
      if (Math.abs(dx) > 50) nayta(nyt + (dx < 0 ? 1 : -1));
      alkuX = null;
    });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") sulje();
      if (e.key === "ArrowLeft") nayta(nyt - 1);
      if (e.key === "ArrowRight") nayta(nyt + 1);
    });
  }

  // ---------- Sivut ----------
  function naytaLista(tarinat, kohde) {
    if (!tarinat.length) {
      kohde.innerHTML = '<p class="empty-state">Ensimmäiset tarinat ilmestyvät pian.</p>';
      return;
    }
    const osoite = (t) => `tarina.html?tarina=${encodeURIComponent(t.tag)}`;
    const kuva = (t, w) => t.kansi ? `<img src="${esc(kuvaUrl(t.kansi.kuva, w))}" alt="" />` : "";
    const [n, ...muut] = tarinat;
    kohde.innerHTML = `
      <a class="nosto${n.kansi ? "" : " ilman-kuvaa"}" href="${osoite(n)}">${kuva(n, 800)}
        <div><p>${luonnosMerkki(n)}${esc(n.aihe)}</p><h2>${esc(n.otsikko)}</h2>
        ${n.ingressi ? `<p class="nosto-ingressi">${esc(n.ingressi.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"))}</p>` : ""}
        <p>${n.julkaistu ? pvm(n.julkaistu) + " · " : ""}${lukuaika(n)}</p></div></a>
      <div class="muut">${muut.map((t) => `<a href="${osoite(t)}">${kuva(t, 700)}
        <p class="aihe">${esc(t.aihe)}</p><h3>${esc(t.otsikko)}</h3>
        <p>${luonnosMerkki(t)}${t.julkaistu ? pvm(t.julkaistu) + " · " : ""}${lukuaika(t)}</p></a>`).join("")}</div>`;
  }

  function naytaTarina(tarinat, kohde) {
    const tag = new URLSearchParams(location.search).get("tarina");
    const t = tarinat.find((x) => x.tag === tag);
    if (!t) {
      kohde.innerHTML = '<p class="tila">Tarinaa ei löytynyt. <a href="tarinat.html">Katso kaikki tarinat</a></p>';
      return;
    }
    document.title = `${t.otsikko} – Kohoraa`;
    (POHJAT[t.layout] || POHJAT.lehtijuttu)(t, kohde);
    // Sisältö syntyy vasta nyt, joten #luku-linkki pitää kohdistaa itse.
    const luku = location.hash && $(decodeURIComponent(location.hash.slice(1)));
    if (luku) luku.scrollIntoView({ behavior: "instant" });
  }

  // Cloudflare palauttaa puuttuvan tiedoston tilalla etusivun, joten HTML hylätään.
  async function haeTeksti(t) {
    try {
      const res = await fetch(`tekstit/${encodeURIComponent(t.tag)}.md`, { cache: "no-cache" });
      const teksti = res.ok ? await res.text() : "";
      if (/^\s*<!doctype/i.test(teksti)) throw new Error(`tekstit/${t.tag}.md puuttuu`);
      if (t.luvut) jaaLuvuille(t, teksti);
      else t.teksti = teksti;
    } catch (err) {
      console.error(err);
    }
  }

  async function aloita() {
    const kohde = $("tarinat-lista") || $("tarina");
    try {
      const res = await fetch("tarinat.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`tarinat.json: ${res.status}`);
      const kaikki = await res.json();
      // Uusin ensin; samana päivänä julkaistut tiedoston järjestyksessä.
      const tarinat = kaikki
        .filter((t) => ESIKATSELU || t.julkaistu)
        .sort((a, b) => (b.julkaistu || "").localeCompare(a.julkaistu || ""));
      const avattu = new URLSearchParams(location.search).get("tarina");
      await Promise.all(
        tarinat.filter((t) => kohde.id !== "tarina" || t.tag === avattu).map(haeTeksti)
      );
      (kohde.id === "tarina" ? naytaTarina : naytaLista)(tarinat, kohde);
    } catch (err) {
      console.error(err);
      kohde.innerHTML = '<p class="tila">Tarinoiden lataus epäonnistui. Kokeile päivittää sivu.</p>';
    }
  }

  aloita();
})();
