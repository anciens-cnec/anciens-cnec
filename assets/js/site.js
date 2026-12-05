/* Site de l'Amicale des anciens du 1er Bataillon de choc et du C.N.E.C. */
(function () {
  "use strict";

  /* ---- menu déroulant « L'association » ---- */
  function closeMenus() {
    document.querySelectorAll(".menu").forEach(function (m) { m.hidden = true; });
    document.querySelectorAll("[data-menu]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-menu]");
    if (t) {
      var panel = document.getElementById("menu-" + t.dataset.menu);
      var open = !panel.hidden;
      closeMenus();
      panel.hidden = open;
      t.setAttribute("aria-expanded", String(!open));
      return;
    }
    if (!e.target.closest(".menu")) closeMenus();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenus(); });

  /* ---- menu mobile ---- */
  var burger = document.getElementById("burger");
  if (burger) burger.addEventListener("click", function () {
    var open = document.body.classList.toggle("menuopen");
    burger.setAttribute("aria-expanded", String(open));
  });

  /* ---- filet sous l'en-tête au défilement ---- */
  var hdr = document.getElementById("hdr");
  if (hdr) window.addEventListener("scroll", function () {
    hdr.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  /* ---- filtres (galerie, actualités) ---- */
  function bindFilter(attr, itemsSel) {
    document.querySelectorAll("[" + attr + "]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var scope = btn.closest("main") || document;
        scope.querySelectorAll("[" + attr + "]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        var val = btn.getAttribute(attr);
        scope.querySelectorAll(itemsSel).forEach(function (it) {
          it.hidden = !(val === "tous" || it.dataset.cat === val);
        });
      });
    });
  }
  bindFilter("data-galfilter", ".gal figure");
  bindFilter("data-newsfilter", ".news article");

  /* ---- visionneuse ---- */
  var lb = document.getElementById("lightbox"),
      lbImg = document.getElementById("lb-img"),
      lbCap = document.getElementById("lb-cap"),
      lastFocus = null;

  var serie = [], rang = -1;
  function legende(img) {
    var cap = img.dataset.caption;
    if (!cap) {
      var fig = img.closest("figure");
      var fc = fig && fig.querySelector("figcaption");
      /* Le saut de ligne de la legende separe le sujet de la date : sans cela,
         textContent souderait les deux ("...de la garenovembre 2026"). */
      cap = fc ? fc.innerHTML.replace(/<br\s*\/?>/gi, " · ")
                             .replace(/<[^>]+>/g, "")
                             .replace(/\s+/g, " ").trim()
               : img.alt;
    }
    return cap;
  }
  function openLightbox(src, alt, caption) {
    lbImg.src = src; lbImg.alt = alt || "";
    var compte = serie.length > 1 ? "  ·  " + (rang + 1) + " / " + serie.length : "";
    lbCap.textContent = (caption || "") + compte; lbCap.hidden = !(caption || compte);
    var p = document.getElementById("lb-prev"), n = document.getElementById("lb-next");
    if (p) p.hidden = serie.length < 2;
    if (n) n.hidden = serie.length < 2;
    lb.hidden = false;
    document.getElementById("lb-close").focus();
  }
  function aller(pas) {
    if (serie.length < 2) return;
    rang = (rang + pas + serie.length) % serie.length;
    var img = serie[rang];
    openLightbox(img.currentSrc || img.src, img.alt, legende(img));
  }
  function closeLightbox() {
    lb.hidden = true; lbImg.src = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (lb) {
    document.addEventListener("click", function (e) {
      if (e.target.closest("#lightbox")) {
        if (e.target.closest("#lb-prev")) return aller(-1);
        if (e.target.closest("#lb-next")) return aller(1);
        if (e.target.closest("#lb-close") || !e.target.closest(".frame")) closeLightbox();
        return;
      }
      var trigger = e.target.closest(".prodphoto, .photo img, .sitephoto, .gal img");
      if (!trigger) return;
      lastFocus = document.activeElement;
      var img = trigger.tagName === "IMG" ? trigger : trigger.querySelector("img");
      if (!img) return;
      var cap = trigger.dataset.caption || legende(img);
      var album = img.closest(".album");
      serie = album ? Array.prototype.slice.call(document.querySelectorAll(".album img")) : [];
      rang = serie.indexOf(img);
      openLightbox(img.currentSrc || img.src, img.alt, cap);
    });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") aller(-1);
      else if (e.key === "ArrowRight") aller(1);
    });
  }

  /* ---- afficher ou masquer un mot de passe ----
     Ajoute un oeil au bout de chaque champ de mot de passe de la page.
     Vaut pour l'espace membres, l'administration et la page des delegues. */
  var OEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 12S5.5 5 12 5s10.2 7 10.2 7-3.7 7-10.2 7S1.8 12 1.8 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  var OEIL_BARRE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c6.5 0 10.2 7 10.2 7a18 18 0 0 1-2.8 3.6M6.3 6.8A18 18 0 0 0 1.8 12S5.5 19 12 19a9.8 9.8 0 0 0 4-.8"/><path d="m9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m3 3 18 18"/></svg>';

  document.querySelectorAll('input[type="password"]').forEach(function (champ) {
    if (champ.dataset.oeil) return;
    champ.dataset.oeil = "1";

    var enveloppe = document.createElement("span");
    enveloppe.className = "mdp-hote";
    champ.parentNode.insertBefore(enveloppe, champ);
    enveloppe.appendChild(champ);

    var b = document.createElement("button");
    b.type = "button";
    b.className = "voir-mdp";
    b.innerHTML = OEIL;
    b.setAttribute("aria-label", "Afficher le mot de passe");
    b.title = "Afficher le mot de passe";

    b.addEventListener("click", function () {
      var masque = champ.type === "password";
      champ.type = masque ? "text" : "password";
      b.innerHTML = masque ? OEIL_BARRE : OEIL;
      var texte = masque ? "Masquer le mot de passe" : "Afficher le mot de passe";
      b.setAttribute("aria-label", texte);
      b.title = texte;
      champ.focus();
    });

    enveloppe.appendChild(b);
  });
})();


/* ---- Marque « Nouveau » -------------------------------------------------
   Rien à tenir à jour : la fraîcheur se lit sur la date déjà affichée par
   chaque carte. Passé FRAICHEUR jours, la marque disparaît d'elle-même. */
(function () {
  var FRAICHEUR = 30;
  var MOIS = { "janvier":0,"février":1,"fevrier":1,"mars":2,"avril":3,"mai":4,"juin":5,
               "juillet":6,"août":7,"aout":7,"septembre":8,"octobre":9,
               "novembre":10,"décembre":11,"decembre":11 };
  var RE = /(\d{1,2})\s+(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)\s+(\d{4})/gi;

  /* La dernière date citée : « 28 et 29 novembre » reste neuve jusqu'au 29. */
  function dateDe(bloc) {
    if (bloc.dataset.date) {
      var d = new Date(bloc.dataset.date + "T12:00:00");
      return isNaN(d.getTime()) ? null : d;
    }
    /* Dans l'ordre de confiance : le champ de date, puis la ligne en
       chasse fixe, puis le chapeau. Un querySelector groupé rendrait le
       premier element du document, pas le plus fiable. */
    var source = null, ou = [".date", ".mono", ".b p", "p"];
    for (var k = 0; k < ou.length && !source; k++) {
      var cand = bloc.querySelector(ou[k]);
      if (cand) { RE.lastIndex = 0; if (RE.test(cand.textContent.toLowerCase())) source = cand; }
    }
    if (!source) return null;
    var txt = source.textContent.toLowerCase(), m, dernier = null;
    RE.lastIndex = 0;
    while ((m = RE.exec(txt)) !== null) dernier = m;
    if (!dernier) return null;
    return new Date(+dernier[3], MOIS[dernier[2]], +dernier[1], 12);
  }

  function joursDepuis(d) { return (Date.now() - d.getTime()) / 86400000; }

  function marque() {
    var e = document.createElement("span");
    e.className = "neuf"; e.textContent = "Nouveau";
    return e;
  }

  var neufs = [];
  var blocs = document.querySelectorAll(
    "#accueil-actus article.card, .news article, .album-card");
  Array.prototype.forEach.call(blocs, function (bloc) {
    var d = dateDe(bloc);
    if (!d) return;
    var age = joursDepuis(d);
    if (age < 0 || age > FRAICHEUR) return;
    var tag = bloc.querySelector(".tag");
    if (tag && tag.parentNode) tag.parentNode.insertBefore(marque(), tag.nextSibling);
    else bloc.insertBefore(marque(), bloc.firstChild);
    var titre = bloc.querySelector("h3");
    var lien = bloc.querySelector("a[href]") || (bloc.tagName === "A" ? bloc : null);
    if (titre && lien) neufs.push({ d: d, titre: titre.textContent.trim(),
                                    href: lien.getAttribute("href") });
  });

  /* Le bandeau d'accueil : la section Actualités est à deux écrans du haut
     de page, il faut donc annoncer la nouveauté dès l'arrivée. */
  var hote = document.getElementById("bandeau-neuf");
  if (!hote || !neufs.length) return;
  neufs.sort(function (a, b) { return b.d - a.d; });
  var n = neufs[0];
  var quoi = document.createElement("span");
  quoi.className = "quoi"; quoi.textContent = n.titre;
  var quand = document.createElement("span");
  quand.className = "quand";
  quand.textContent = n.d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  var voir = document.createElement("a");
  voir.className = "btn sm"; voir.href = n.href; voir.textContent = "Découvrir";
  hote.appendChild(marque());
  hote.appendChild(quoi);
  hote.appendChild(quand);
  hote.appendChild(voir);
  hote.className = "bandeau-neuf";
  hote.hidden = false;
  if (neufs.length > 1) {
    var autres = document.createElement("span");
    autres.className = "quand";
    autres.textContent = "et " + (neufs.length - 1) +
      (neufs.length - 1 > 1 ? " autres nouveautés" : " autre nouveauté");
    hote.insertBefore(autres, voir);
  }
})();
