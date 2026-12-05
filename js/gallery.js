(function () {
  const gamesContainer = document.getElementById("games");
  const filterBar = document.getElementById("sport-filter");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  let currentImages = []; // [{public_id, format}, ...]
  let currentIndex = 0;
  let currentGame = null;
  const captionLink = document.getElementById("lightbox-caption-link");

  // Kaikki ottelut + niiden Cloudinary-kuvat ladataan kerran muistiin,
  // jotta lajisuodatus voi vaihtaa näkymää ilman uutta verkkohakua.
  let loadedGames = [];
  let activeSport = "kaikki";

  // Pikkukuvat: vain leveys rajattu, EI pakotettua muotoa/rajausta —
  // pysty- ja vaakakuvat näkyvät omassa luontaisessa muodossaan
  // masonry-tyylisessä ruudukossa (ks. CSS: .grid käyttää columns-asettelua).
  function thumbUrl(publicId, format) {
    return `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/w_500,c_limit,q_auto,f_auto/${publicId}.${format}`;
  }


  // Lasketaan sopiva leveys näytön koon mukaan (huomioi myös
  // retina-näytöt devicePixelRatio:n kautta), rajattuna järkeviin
  // ääripäihin ettei koskaan pyydetä tarpeettoman isoa tai pientä kuvaa.
  function targetWidth() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * dpr);
    return Math.min(Math.max(w, 640), 2000);
  }

  function fullUrl(publicId, format) {
    const resize = `w_${targetWidth()},c_limit,q_auto,f_auto`;
    const watermark = "l_text:Arial_38:galleria.kohoraa.fi,co_white,o_80,g_south_east,x_24,y_24";
    return `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/${resize}/${watermark}/${publicId}.${format}`;
  }

  function preloadFull(item) {
    const img = new Image();
    img.src = fullUrl(item.public_id, item.format);
  }

  function preloadNeighbors(images, index) {
    if (images.length < 2) return;
    const nextIndex = (index + 1) % images.length;
    const prevIndex = (index - 1 + images.length) % images.length;
    preloadFull(images[nextIndex]);
    preloadFull(images[prevIndex]);
  }

  // Näyttää ensin sumean pikkukuvan heti, ja vaihtaa sen tarkkaan
  // versioon vasta kun se on kokonaan ladattu taustalla ("blur-up").
  function showImage(index) {
    const item = currentImages[index];
    if (!item) return;

    lightboxImg.classList.add("is-loading");
    // Käytetään jo ladattua pikkukuvaa välittömänä esikatseluna —
    // se on todennäköisesti jo selaimen välimuistissa ruudukosta,
    // joten tämä on nopeampi kuin erillinen sumennettu Cloudinary-haku.
    lightboxImg.src = thumbUrl(item.public_id, item.format);

    const full = fullUrl(item.public_id, item.format);
    const loader = new Image();
    loader.onload = () => {
      if (currentImages[currentIndex] !== item) return;
      lightboxImg.src = full;
      lightboxImg.classList.remove("is-loading");
    };
    loader.src = full;
  }

  // GoatCounter-tapahtumaseuranta (mukautetut tapahtumat Cloudflaren rinnalle).
  // Ei riko mitään jos skripti ei vielä ole ehtinyt latautua.
  function trackEvent(path, title) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path, title, event: true });
    }
  }

  const gameViewObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const tag = entry.target.dataset.tag;
                if (tag) trackEvent(`ottelu-katselu/${tag}`, "Ottelu katsottu");
                gameViewObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.3 }
        )
      : null;

  function formatDate(iso) {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("fi-FI", { day: "numeric", month: "long", year: "numeric" });
  }

  function capitalize(str) {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Laji määrää seuran logon: jääkiekko = Kohoraa, jalkapallo = Tuisku Orivesi.
  function clubLogoFor(laji) {
    const key = (laji || "").toLowerCase();
    if (key === "jääkiekko") return { src: "assets/logo-jaakiekko.png", alt: "Kohoraa" };
    if (key === "jalkapallo") return { src: "assets/logo-tuisku.png", alt: "Tuisku Orivesi" };
    if (key === "lentopallo") return { src: "assets/logo-lentopallo.png", alt: "OrPo Orivesi" };
    return null;
  }

  function gameLabel(game) {
    return `${game.title || "Ottelu"}, ${formatDate(game.date)}`;
  }

  function updateCaptionLink(game) {
    if (!captionLink || !game) return;
    const params = new URLSearchParams({
      aihe: "Kuvapyyntö",
      peli: game.tag,
      otsikko: gameLabel(game)
    });
    captionLink.href = `yhteydenotto.html?${params.toString()}`;
  }

  function openLightbox(images, index, game) {
    currentImages = images;
    currentIndex = index;
    currentGame = game;
    showImage(currentIndex);
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    preloadNeighbors(currentImages, currentIndex);
    updateCaptionLink(currentGame);
    trackEvent(`kuva-avattu/${game.tag}`, "Kuva avattu");
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  function step(delta) {
    currentIndex = (currentIndex + delta + currentImages.length) % currentImages.length;
    showImage(currentIndex);
    preloadNeighbors(currentImages, currentIndex);
  }

  document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev").addEventListener("click", () => step(-1));
  document.getElementById("lightbox-next").addEventListener("click", () => step(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  // Pyyhkäisytuki kosketusnäytöille (puhelin/tabletti).
  // Vaakasuuntainen liike selaa kuvia, pystysuuntainen jätetään huomiotta
  // (ettei vahingossa laukea kun käyttäjä yrittää vain scrollata).
  let touchStartX = 0;
  let touchStartY = 0;
  const SWIPE_THRESHOLD = 50;

  lightbox.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    "touchend",
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      const deltaY = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(deltaX) < SWIPE_THRESHOLD) return;
      if (Math.abs(deltaX) < Math.abs(deltaY)) return; // pystyliike, ei selausta

      if (deltaX < 0) {
        step(1); // pyyhkäisy vasemmalle -> seuraava kuva
      } else {
        step(-1); // pyyhkäisy oikealle -> edellinen kuva
      }
    },
    { passive: true }
  );

  async function loadGamePhotos(tag) {
    const url = `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/list/${encodeURIComponent(tag)}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Kuvia ei löytynyt tagilla " + tag);
    const data = await res.json();
    return data.resources || [];
  }

  function renderFilterBar(sports) {
    if (!filterBar) return;
    filterBar.innerHTML = "";

    const options = ["kaikki", ...sports];
    options.forEach((sport) => {
      const btn = document.createElement("button");
      btn.className = "filter-pill" + (sport === activeSport ? " is-active" : "");
      btn.textContent = sport === "kaikki" ? "Kaikki" : capitalize(sport);
      btn.addEventListener("click", () => {
        activeSport = sport;
        renderFilterBar(sports);
        renderGames();
      });
      filterBar.appendChild(btn);
    });
  }

  function renderGame(game, index, total) {
    const section = document.createElement("section");
    section.className = "game";
    section.id = `ottelu-${game.tag}`;
    section.dataset.tag = game.tag;
    if (gameViewObserver) gameViewObserver.observe(section);

    const number = String(total - index).padStart(2, "0");

    const meta = document.createElement("div");
    meta.className = "game-meta";
    const logo = clubLogoFor(game.laji);
    if (logo) {
      const logoImg = document.createElement("img");
      logoImg.className = "club-logo";
      logoImg.src = logo.src;
      logoImg.alt = logo.alt;
      meta.appendChild(logoImg);
    }

    const numberSpan = document.createElement("span");
    numberSpan.className = "game-number";
    numberSpan.textContent = `${capitalize(game.laji) || "Ottelu"} ${number}`;
    meta.appendChild(numberSpan);

    const dateSpan = document.createElement("span");
    dateSpan.className = "game-date";
    dateSpan.textContent = formatDate(game.date);
    meta.appendChild(dateSpan);

    const titleH2 = document.createElement("h2");
    titleH2.className = "game-title";
    titleH2.textContent = game.title || "Ottelu";
    meta.appendChild(titleH2);

    if (game.venue) {
      const venueSpan = document.createElement("span");
      venueSpan.className = "game-venue";
      venueSpan.textContent = game.venue;
      meta.appendChild(venueSpan);
    }


    section.appendChild(meta);

    if (game.raportti) {
      const report = document.createElement("p");
      report.className = "game-report";
      report.textContent = game.raportti;
      section.appendChild(report);
    }

    // Jakolinkki /ottelu/<tag> näyttää WhatsAppissa ym. ottelun oman
    // esikatselukortin (ks. functions/_lib/jaa.js).
    const actions = document.createElement("div");
    actions.className = "game-actions";
    const shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "game-share";
    const shareIcon =
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
    const doneIcon =
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';
    const setLabel = (icon, text) => {
      shareBtn.innerHTML = icon;
      const span = document.createElement("span");
      span.textContent = text;
      shareBtn.appendChild(span);
    };
    setLabel(shareIcon, "Jaa ottelu");
    shareBtn.addEventListener("click", async () => {
      const url = `${window.location.origin}/ottelu/${encodeURIComponent(game.tag)}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: game.title || "Ottelu", url });
        } catch (e) {
          // käyttäjä perui jakamisen
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        shareBtn.classList.add("is-done");
        setLabel(doneIcon, "Linkki kopioitu");
      } catch (e) {
        window.prompt("Kopioi linkki:", url);
      }
      setTimeout(() => {
        shareBtn.classList.remove("is-done");
        setLabel(shareIcon, "Jaa ottelu");
      }, 2000);
    });
    actions.appendChild(shareBtn);
    section.appendChild(actions);

    const resources = game.resources || [];

    if (!resources.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Ei kuvia vielä tästä ottelusta.";
      section.appendChild(empty);
      gamesContainer.appendChild(section);
      const divider = document.createElement("hr");
      divider.className = "rink-divider";
      gamesContainer.appendChild(divider);
      return;
    }

    const grid = document.createElement("div");
    grid.className = "grid";

    // MobilePay-kortti yhtenä "kuvana" ruudukon keskelle (kaikki lajit).
    // Ei kuulu lightboxin kuvalistaan, joten selaus ja kuvanumerot pysyvät ennallaan.
    const mobilepayOn =
      typeof MOBILEPAY_CONFIG !== "undefined" &&
      !MOBILEPAY_CONFIG.code.startsWith("VAIHDA");
    const mpIndex = resources.length >= 4 ? Math.floor(resources.length / 2) : resources.length;

    function appendMobilepayCard() {
      const card = document.createElement("div");
      card.className = "thumb mobilepay-thumb";
      const lead = document.createElement("p");
      lead.textContent = `Piditkö kuvista? Voit halutessasi tukea ${MOBILEPAY_CONFIG.teamName} -joukkuetta MobilePaylla`;
      const code = document.createElement("span");
      code.className = "mp-code";
      code.textContent = MOBILEPAY_CONFIG.code;
      const recipient = document.createElement("p");
      recipient.textContent = `(vastaanottaja ${MOBILEPAY_CONFIG.recipientName})`;
      card.append(lead, code, recipient);
      grid.appendChild(card);
    }

    resources.forEach((r, i) => {
      if (mobilepayOn && i === mpIndex) appendMobilepayCard();
      const thumb = document.createElement("div");
      thumb.className = "thumb";
      const img = document.createElement("img");
      img.src = thumbUrl(r.public_id, r.format);
      img.loading = "lazy";
      img.alt = `${game.title || "Ottelu"}, kuva ${i + 1}`;
      thumb.appendChild(img);
      thumb.addEventListener("click", () => openLightbox(resources, i, game));
      grid.appendChild(thumb);
    });
    if (mobilepayOn && mpIndex === resources.length) appendMobilepayCard();

    section.appendChild(grid);
    gamesContainer.appendChild(section);

    const divider = document.createElement("hr");
    divider.className = "rink-divider";
    gamesContainer.appendChild(divider);
  }

  function renderJumpMenu(filtered) {
    const wrap = document.getElementById("jump-select-wrap");
    const select = document.getElementById("jump-select");
    if (!wrap || !select) return;

    if (filtered.length < 2) {
      wrap.style.display = "none";
      return;
    }

    wrap.style.display = "block";
    select.innerHTML = '<option value="">Valitse ottelu…</option>';
    filtered.forEach((game) => {
      const opt = document.createElement("option");
      opt.value = game.tag;
      opt.textContent = `${formatDate(game.date)} — ${game.title || "Ottelu"}`;
      select.appendChild(opt);
    });
  }

  document.addEventListener("change", (e) => {
    if (e.target && e.target.id === "jump-select") {
      const tag = e.target.value;
      if (!tag) return;
      const el = document.getElementById(`ottelu-${tag}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      e.target.value = "";
    }
  });

  // Näyttää tarttuvassa palkissa minkä ottelun kohdalla ollaan parhaillaan.
  const nowViewingEl = document.getElementById("now-viewing");
  const stickyBar = document.getElementById("ottelu-nav-sticky");

  // Mitataan tarttuvan palkin todellinen korkeus, jotta vieritys otteluun
  // jättää juuri sen verran tilaa ettei otsikko jää palkin alle piiloon.
  function updateStickyOffset() {
    if (!stickyBar) return;
    const height = stickyBar.getBoundingClientRect().height;
    document.documentElement.style.setProperty("--sticky-offset", `${height + 16}px`);
  }

  window.addEventListener("resize", updateStickyOffset, { passive: true });

  function updateNowViewing() {
    if (!nowViewingEl) return;
    const sections = Array.from(gamesContainer.querySelectorAll(".game"));
    if (!sections.length) {
      nowViewingEl.textContent = "";
      return;
    }

    const barHeight = stickyBar ? stickyBar.getBoundingClientRect().height : 0;
    const threshold = barHeight + 20;

    let current = sections[0];
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= threshold) {
        current = s;
      } else {
        break;
      }
    }

    const titleEl = current.querySelector(".game-title");
    nowViewingEl.textContent = "";
    nowViewingEl.appendChild(document.createTextNode("Katsot nyt: "));
    const b = document.createElement("b");
    b.textContent = titleEl ? titleEl.textContent : "";
    nowViewingEl.appendChild(b);
  }

  window.addEventListener("scroll", updateNowViewing, { passive: true });

  function renderGames() {
    gamesContainer.innerHTML = "";

    const filtered =
      activeSport === "kaikki"
        ? loadedGames
        : loadedGames.filter((g) => (g.laji || "").toLowerCase() === activeSport);

    renderJumpMenu(filtered);

    if (!filtered.length) {
      gamesContainer.innerHTML = '<p class="empty-state">Ei otteluita tällä suodattimella.</p>';
      return;
    }

    filtered.forEach((game, i) => renderGame(game, i, filtered.length));
    updateStickyOffset();
    updateNowViewing();
  }

  async function init() {
    gamesContainer.innerHTML = '<p class="loading-state">Ladataan otteluita…</p>';
    const yearEl = document.getElementById("copyright-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    try {
      const gamesRes = await fetch("games.json");
      const games = await gamesRes.json();
      games.sort((a, b) => (a.date < b.date ? 1 : -1));

      if (!games.length) {
        gamesContainer.innerHTML = '<p class="empty-state">Ei vielä otteluita julkaistuna.</p>';
        return;
      }

      const heroEl = document.getElementById("hero");
      let heroSet = false;
    
      // Nopea polku: jos tuoreimmalla ottelulla on tallennettu kansikuva,
      // hero asetetaan heti — ei tarvitse odottaa erillistä kuvahakua.
      if (games.length && games[0].kansikuva && games[0].kansikuva.public_id) {
        const kv = games[0].kansikuva;
        const heroUrl = `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/w_1600,h_1000,c_fill,g_auto,q_auto,f_auto/${kv.public_id}.${kv.format}`;
        heroEl.style.backgroundImage = `url("${heroUrl}")`;
        heroSet = true;
      }
      // Jos linkki osoittaa tiettyyn otteluun (esim. lightboxin "pyydä kuva"
      // -linkistä), vieritetään sinne heti kun JUURI se ottelu on renderöity
      // — ei tarvitse odottaa kaikkien otteluiden latautumista.
      const targetHash = window.location.hash ? window.location.hash.slice(1) : null;
      let scrolledToTarget = false;

      gamesContainer.innerHTML = "";
      loadedGames = [];
      let renderedCount = 0;

      for (const game of games) {
        let resources = [];
        try {
          resources = await loadGamePhotos(game.tag);
        } catch (err) {
          resources = [];
        }
        const fullGame = Object.assign({}, game, { resources });
        loadedGames.push(fullGame);

        // Oletussuodatin on aina "kaikki" ensilatauksella, joten piirretään
        // jokainen ottelu heti sitä mukaa kun sen kuvat ovat valmiit.
        renderGame(fullGame, renderedCount, games.length);
        renderedCount++;

        if (!scrolledToTarget && targetHash && `ottelu-${game.tag}` === targetHash) {
          scrolledToTarget = true;
          requestAnimationFrame(() => {
            const el = document.getElementById(targetHash);
            if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
          });
        }

        if (!heroSet && resources.length && heroEl) {
          const hero = resources[0];
          const heroUrl = `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload/w_1600,h_1000,c_fill,g_auto,q_auto,f_auto/${hero.public_id}.${hero.format}`;
          heroEl.style.backgroundImage = `url("${heroUrl}")`;
          heroSet = true;
        }
      }

      const sports = Array.from(
        new Set(loadedGames.map((g) => (g.laji || "").toLowerCase()).filter(Boolean))
      ).sort();

      renderFilterBar(sports);
      renderJumpMenu(loadedGames);
      updateStickyOffset();
      updateNowViewing();
    } catch (err) {
      gamesContainer.innerHTML = '<p class="empty-state">Otteluita ei voitu ladata juuri nyt.</p>';
      console.error(err);
    }
  }

  init();
})();
