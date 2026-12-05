
document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const navbar = document.getElementById("navbar");
    const navToggle = document.getElementById("nav-toggle");
    const navLinksContainer = document.getElementById("nav-links");
    const navIndicator = document.getElementById("nav-indicator");
    const navItems = document.querySelectorAll(".nav-links a[href^='#']");
    const sections = document.querySelectorAll("section[id]");
    const scrollProgressBar = document.getElementById("scroll-progress-bar");
    const heroSection = document.getElementById("beranda");
    const heroBgWrap = document.getElementById("hero-bg-wrap");
    const heroContent = document.querySelector(".hero-content");

    function closeMobileMenu() {
        if (!navToggle || !navLinksContainer) return;
        navLinksContainer.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
    }

    // Posisi garis indikator aktif di navbar
    function moveNavIndicator(targetLink) {
        if (!navIndicator || !navLinksContainer || !targetLink) return;
        if (window.innerWidth <= 720) {
            navIndicator.classList.remove("is-ready");
            return;
        }
        const containerRect = navLinksContainer.getBoundingClientRect();
        const linkRect = targetLink.getBoundingClientRect();
        const offsetLeft = linkRect.left - containerRect.left;
        navIndicator.style.width = `${linkRect.width}px`;
        navIndicator.style.transform = `translateX(${offsetLeft}px)`;
        navIndicator.classList.add("is-ready");
    }

    function syncNavIndicatorToActive() {
        const activeLink = document.querySelector(".nav-links a.active") || navItems[0];
        if (activeLink) moveNavIndicator(activeLink);
    }

    if (navLinksContainer && navItems.length > 0) {
        navItems.forEach(link => {
            link.addEventListener("mouseenter", () => moveNavIndicator(link));
        });
        navLinksContainer.addEventListener("mouseleave", syncNavIndicatorToActive);
        window.addEventListener("resize", syncNavIndicatorToActive);
    }

    // Efek scroll: navbar, active section, scroll progress bar, & parallax hero
    let scrollTicking = false;
    function updateScrollState() {
        const scrollY = window.scrollY;

        if (navbar) {
            navbar.classList.toggle("scrolled", scrollY > 40);
        }

        // Scroll progress bar di bagian atas
        if (scrollProgressBar) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
            scrollProgressBar.style.transform = `scaleX(${progress})`;
        }

        // Parallax ringan pada Hero Section
        if (!prefersReducedMotion && heroSection && heroBgWrap) {
            const heroHeight = heroSection.offsetHeight;
            if (scrollY <= heroHeight) {
                heroBgWrap.style.setProperty("--hero-parallax", `${(scrollY * 0.22).toFixed(1)}px`);
                if (heroContent) {
                    heroContent.style.setProperty("--hero-content-parallax", `${(scrollY * 0.08).toFixed(1)}px`);
                }
            }
        }

        // Sorot menu aktif berdasarkan posisi gulir
        const scrollPos = scrollY + 140;
        let currentSectionId = "beranda";

        sections.forEach(section => {
            if (scrollPos >= section.offsetTop) {
                currentSectionId = section.getAttribute("id");
            }
        });

        navItems.forEach(link => {
            const hrefId = link.getAttribute("href").slice(1);
            link.classList.toggle("active", hrefId === currentSectionId);
        });

        syncNavIndicatorToActive();
        scrollTicking = false;
    }

    updateScrollState();
    window.addEventListener("scroll", () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateScrollState);
            scrollTicking = true;
        }
    }, { passive: true });

    // Toggle menu navigasi di layar kecil
    if (navToggle && navLinksContainer) {
        navToggle.addEventListener("click", () => {
            const isOpen = navLinksContainer.classList.toggle("open");
            navToggle.classList.toggle("open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") {
                closeMobileMenu();
            }
        });
    }

    // Smooth scroll navigasi menu & tombol anchor
    const smoothLinks = document.querySelectorAll('a[href^="#"]');
    smoothLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            const targetId = this.getAttribute("href");
            if (targetId.length > 1) {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    closeMobileMenu();
                    targetElement.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }
            }
        });
    });

    // Tab Switcher Rute Akses Kendaraan + Sliding Glider
    const routeTabs = document.querySelectorAll(".route-tab[data-route-tab]");
    const routePanels = document.querySelectorAll(".route-tabpanel");
    const routeTabGlider = document.getElementById("route-tab-glider");

    function moveRouteGlider(targetTab) {
        if (!routeTabGlider || !targetTab || window.innerWidth <= 720) return;
        const parent = targetTab.parentElement;
        if (!parent) return;
        const parentRect = parent.getBoundingClientRect();
        const tabRect = targetTab.getBoundingClientRect();
        routeTabGlider.style.width = `${tabRect.width}px`;
        routeTabGlider.style.transform = `translateX(${tabRect.left - parentRect.left - 6}px)`;
    }

    function activateRouteTab(targetTab) {
        const panelId = targetTab.getAttribute("aria-controls");

        routeTabs.forEach(tab => {
            const isSelected = tab === targetTab;
            tab.classList.toggle("active", isSelected);
            tab.setAttribute("aria-selected", String(isSelected));
            tab.setAttribute("tabindex", isSelected ? "0" : "-1");
        });

        moveRouteGlider(targetTab);

        routePanels.forEach(panel => {
            panel.hidden = panel.id !== panelId;
        });
    }

    if (routeTabs.length > 0 && routePanels.length > 0) {
        const initialActiveTab = document.querySelector(".route-tab.active") || routeTabs[0];
        moveRouteGlider(initialActiveTab);
        window.addEventListener("resize", () => {
            const currentActive = document.querySelector(".route-tab.active");
            if (currentActive) moveRouteGlider(currentActive);
        });

        routeTabs.forEach((tab, index) => {
            tab.addEventListener("click", () => activateRouteTab(tab));

            tab.addEventListener("keydown", e => {
                let nextIndex = null;
                if (e.key === "ArrowRight") {
                    nextIndex = (index + 1) % routeTabs.length;
                } else if (e.key === "ArrowLeft") {
                    nextIndex = (index - 1 + routeTabs.length) % routeTabs.length;
                }
                if (nextIndex !== null) {
                    e.preventDefault();
                    routeTabs[nextIndex].focus();
                    activateRouteTab(routeTabs[nextIndex]);
                }
            });
        });
    }

    // Animasi Angka Hitung Naik (Count-Up)
    function animateCountUp(el) {
        if (!el || el.dataset.counted === "true") return;
        el.dataset.counted = "true";

        const target = parseFloat(el.dataset.countTarget);
        if (Number.isNaN(target)) return;

        const prefix = el.dataset.countPrefix || "";
        const suffix = el.dataset.countSuffix || "";
        const decimals = parseInt(el.dataset.countDecimals || "0", 10);

        if (prefersReducedMotion) {
            const formatted = decimals > 0 ? target.toFixed(decimals).replace(".", ",") : String(target);
            el.textContent = `${prefix}${formatted}${suffix}`;
            return;
        }

        const duration = 1100;
        const startTime = performance.now();

        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;
            const formatted = decimals > 0
                ? current.toFixed(decimals).replace(".", ",")
                : String(Math.round(current));

            el.textContent = `${prefix}${formatted}${suffix}`;

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                const finalFormatted = decimals > 0
                    ? target.toFixed(decimals).replace(".", ",")
                    : String(target);
                el.textContent = `${prefix}${finalFormatted}${suffix}`;
            }
        }

        window.requestAnimationFrame(step);
    }

    // Animasi Scroll Reveal & Trigger Diagram Elevasi / Statistik
    const revealElements = document.querySelectorAll(".reveal");
    const elevationCard = document.getElementById("elevation-card");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        const countables = entry.target.querySelectorAll("[data-count-target]");
                        countables.forEach(animateCountUp);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
        );

        revealElements.forEach(el => revealObserver.observe(el));

        if (elevationCard) {
            const chartObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            elevationCard.classList.add("is-chart-visible");
                            elevationCard.querySelectorAll("[data-count-target]").forEach(animateCountUp);
                            observer.unobserve(elevationCard);
                        }
                    });
                },
                { threshold: 0.28 }
            );
            chartObserver.observe(elevationCard);
        }
    } else {
        revealElements.forEach(el => el.classList.add("is-visible"));
        document.querySelectorAll("[data-count-target]").forEach(animateCountUp);
        if (elevationCard) elevationCard.classList.add("is-chart-visible");
    }

    // Interaksi Statistik Kondisi Kawah (Foto 1)
    const statButtons = document.querySelectorAll(".stat-item[data-stat-key]");
    const statDetailPill = document.getElementById("stat-detail-pill");
    const statDetailText = document.getElementById("stat-detail-text");

    const statDetails = {
        area: {
            pill: "Kondisi Danau",
            text: "Dengan luas permukaan sekitar <strong>54 hektare</strong>, Kawah Ijen merupakan danau kawah asam terbesar di dunia yang airnya berwarna hijau toska pekat akibat pantulan mineral belerang."
        },
        diameter: {
            pill: "Dimensi Kaldera",
            text: "Kaldera utama memiliki diameter sekitar <strong>1 kilometer</strong> dengan tebing batu vulkanik curam dan titik semburan gas solfatara aktif di sisi tenggara."
        },
        depth: {
            pill: "Kedalaman Kawah",
            text: "Cekungan danau kawah mencapai kedalaman sekitar <strong>±200 meter</strong>, menampung puluhan juta meter kubik air panas bercampur asam sulfat."
        },
        ph: {
            pill: "Keasaman Ekstrem",
            text: "Tingkat keasaman air berada di angka <strong>pH 0 hingga 0,5</strong>—setara asam baterai pekat—sehingga pengunjung dilarang keras menyentuh air danau secara langsung."
        }
    };

    if (statButtons.length > 0 && statDetailPill && statDetailText) {
        statButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const key = btn.getAttribute("data-stat-key");
                const info = statDetails[key];
                if (!info) return;

                statButtons.forEach(item => {
                    const isSelected = item === btn;
                    item.classList.toggle("active", isSelected);
                    item.setAttribute("aria-selected", String(isSelected));
                });

                statDetailPill.textContent = info.pill;
                statDetailText.innerHTML = info.text;
            });
        });
    }

    // Interaksi Mini-Widget Kartu Informasi Pendakian (Foto 2)
    function setupMiniSwitch(selector, dataMap, onSelect) {
        const buttons = document.querySelectorAll(selector);
        if (buttons.length === 0) return;

        buttons.forEach(btn => {
            btn.addEventListener("click", () => {
                buttons.forEach(item => item.classList.remove("active"));
                btn.classList.add("active");
                onSelect(btn, dataMap);
            });
        });
    }

    const ticketReadout = document.getElementById("ticket-readout");
    setupMiniSwitch(
        "[data-ticket-tier]",
        {
            booking: { label: "Portal Resmi:", value: "Wajib Online (QR Code)" },
            syarat: { label: "Syarat Wajib:", value: "Surat Sehat & Identitas" },
            tarif: { label: "Tarif WNI/WNA:", value: "Cek Portal (Dapat Berubah)" }
        },
        (btn, mapData) => {
            const data = mapData[btn.getAttribute("data-ticket-tier")];
            if (data && ticketReadout) {
                ticketReadout.innerHTML = `<span class="readout-label">${data.label}</span><strong class="readout-value">${data.value}</strong>`;
            }
        }
    );

    const tempReadout = document.getElementById("temp-readout");
    const tempChip = document.getElementById("temp-chip");
    setupMiniSwitch(
        "[data-temp-mode]",
        {
            night: { chip: "Suhu Puncak", label: "Dini Hari:", value: "2°C–5°C (Angin Dingin)" },
            day: { chip: "Sejuk Cerah", label: "Siang Hari:", value: "10°C–15°C (Terbuka)" }
        },
        (btn, mapData) => {
            const data = mapData[btn.getAttribute("data-temp-mode")];
            if (data && tempReadout) {
                if (tempChip) tempChip.textContent = data.chip;
                tempReadout.innerHTML = `<span class="readout-label">${data.label}</span><strong class="readout-value">${data.value}</strong>`;
            }
        }
    );

    const elevReadout = document.getElementById("elev-readout");
    const elevMetric = document.getElementById("elev-metric");
    setupMiniSwitch(
        "[data-elev-point]",
        {
            paltuding: { metric: "±1.850 mdpl", label: "Titik Awal:", value: "Gerbang Pos Paltuding (0 km)" },
            bibir: { metric: "2.386 mdpl", label: "Puncak Kaldera:", value: "2.386 mdpl (1,5–2,5 jam)" },
            dasar: { metric: "±2.145 mdpl", label: "Area Blue Fire:", value: "Turun ±300–700 m jalur berbatu" }
        },
        (btn, mapData) => {
            const data = mapData[btn.getAttribute("data-elev-point")];
            if (data && elevReadout) {
                if (elevMetric) elevMetric.textContent = data.metric;
                elevReadout.innerHTML = `<span class="readout-label">${data.label}</span><strong class="readout-value">${data.value}</strong>`;
            }
        }
    );

    // Toggle Hide/Show Detail pada Kartu Informasi Pendakian
    const infoDetailToggles = document.querySelectorAll(".info-detail-toggle[aria-controls]");
    infoDetailToggles.forEach(toggle => {
        toggle.addEventListener("click", () => {
            const targetId = toggle.getAttribute("aria-controls");
            const panel = document.getElementById(targetId);
            if (!panel) return;

            const isOpen = panel.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", String(isOpen));
            panel.setAttribute("aria-hidden", String(!isOpen));

            const labelEl = toggle.querySelector(".toggle-label");
            if (labelEl) {
                labelEl.textContent = isOpen ? "Sembunyikan Detail" : "Lihat Detail Lengkap";
            }
        });
    });

    // Peta Interaktif Kawasan Kawah Ijen (Leaflet.js + OpenStreetMap)
    const mapElement = document.getElementById("peta-ijen");
    const mapButtons = document.querySelectorAll(".map-btn[data-target]");

    if (mapElement && typeof L !== "undefined") {
        function createPulseIcon(category) {
            return L.divIcon({
                className: "ijen-marker-wrapper",
                html: `<div class="ijen-map-marker ijen-map-marker--${category}"></div>`,
                iconSize: [22, 22],
                iconAnchor: [11, 20],
                popupAnchor: [0, -18]
            });
        }

        function buildPopupHtml(tagLabel, category, title, desc, mapsUrl) {
            const linkHtml = mapsUrl
                ? `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:11.5px;font-weight:700;color:#0f766e;text-decoration:none;">Buka di Google Maps &nearr;</a>`
                : "";
            return `
                <span class="map-popup-tag map-popup-tag--${category}">${tagLabel}</span>
                <strong class="map-popup-title">${title}</strong>
                <p class="map-popup-desc">${desc}</p>
                ${linkHtml}
            `;
        }

        const locations = {
            kawah: {
                coords: [-8.05778, 114.24194],
                zoom: 14,
                category: "kawah",
                tag: "Puncak & Kawah",
                title: "Kawah Ijen (2.386 mdpl)",
                desc: "Bibir kawah, danau asam toska, dan area pengamatan api biru.",
                mapsUrl: "https://www.google.com/maps/search/?api=1&query=-8.05778,114.24194",
                summary: "Bibir kawah puncak (2.386 mdpl) & danau asam toska — ±3 km jalan kaki (1,5–2,5 jam) dari Pos Paltuding."
            },
            paltuding: {
                coords: [-8.07316, 114.22426],
                zoom: 14,
                category: "paltuding",
                tag: "Pos Pendakian",
                title: "Pos Paltuding (±1.850 mdpl)",
                desc: "Gerbang utama pendakian sekaligus titik temu akses Banyuwangi dan Bondowoso.",
                mapsUrl: "https://www.google.com/maps/search/?api=1&query=-8.07316,114.22426",
                summary: "Gerbang awal pendakian (±1.850 mdpl): area parkir, pemeriksaan tiket QR Code & surat sehat, toilet, serta penyewaan perlengkapan."
            },
            banyuwangi: {
                coords: [-8.18570, 114.25660],
                zoom: 13,
                category: "access",
                tag: "Akses Kendaraan",
                title: "Akses Banyuwangi (Kec. Licin)",
                desc: "Jalur terdekat dari Banyuwangi Kota dengan beberapa tanjakan curam.",
                mapsUrl: "https://www.google.com/maps/dir/?api=1&origin=-8.18570,114.25660&destination=-8.07316,114.22426",
                summary: "Rute Timur via Kec. Licin & Tanjakan Erek-erek (±30–45 km, 1,5–2 jam berkendara menuju Pos Paltuding)."
            },
            bondowoso: {
                coords: [-8.05160, 114.14080],
                zoom: 13,
                category: "access",
                tag: "Akses Kendaraan",
                title: "Akses Bondowoso (Kec. Sempol / Ijen)",
                desc: "Jalur lebih landai dari arah Bondowoso menuju Pos Paltuding.",
                mapsUrl: "https://www.google.com/maps/dir/?api=1&origin=-8.05160,114.14080&destination=-8.07316,114.22426",
                summary: "Rute Barat via Kec. Sempol & Kawah Wurung (±68–70 km, 2–2,5 jam berkendara dengan tanjakan lebih landai)."
            }
        };

        const map = L.map("peta-ijen", {
            scrollWheelZoom: false
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(map);

        const markers = {};
        const markerList = [];

        Object.entries(locations).forEach(([key, loc]) => {
            const marker = L.marker(loc.coords, {
                icon: createPulseIcon(loc.category)
            }).addTo(map);
            marker.bindPopup(buildPopupHtml(loc.tag, loc.category, loc.title, loc.desc, loc.mapsUrl));
            markers[key] = marker;
            markerList.push(marker);
        });

        // Penanda Kawah Wurung sebagai titik singgah di jalur Bondowoso
        const kawahWurung = L.marker([-8.06458, 114.16144], {
            icon: createPulseIcon("access")
        }).addTo(map);
        kawahWurung.bindPopup(
            buildPopupHtml(
                "Titik Singgah",
                "access",
                "Kawah Wurung",
                "Perbukitan savana di jalur Sempol, Bondowoso."
            )
        );
        markerList.push(kawahWurung);

        const allGroup = L.featureGroup(markerList);
        map.fitBounds(allGroup.getBounds().pad(0.18));

        // Garis Jalur (Polyline) Akses Kendaraan & Pendakian
        const routeLines = {
            banyuwangi: L.polyline(
                [
                    [-8.18570, 114.25660],
                    [-8.13250, 114.23980],
                    [-8.09650, 114.23450],
                    [-8.07316, 114.22426]
                ],
                {
                    color: "#f59e0b",
                    weight: 4,
                    opacity: 0.82,
                    lineCap: "round",
                    lineJoin: "round"
                }
            ).addTo(map),
            bondowoso: L.polyline(
                [
                    [-8.05160, 114.14080],
                    [-8.06458, 114.16144],
                    [-8.06880, 114.19450],
                    [-8.07316, 114.22426]
                ],
                {
                    color: "#f59e0b",
                    weight: 4,
                    opacity: 0.82,
                    lineCap: "round",
                    lineJoin: "round"
                }
            ).addTo(map),
            trail: L.polyline(
                [
                    [-8.07316, 114.22426],
                    [-8.06720, 114.23150],
                    [-8.06210, 114.23780],
                    [-8.05778, 114.24194]
                ],
                {
                    color: "#14b8a6",
                    weight: 4.5,
                    opacity: 0.92,
                    dashArray: "8 6",
                    lineCap: "round",
                    lineJoin: "round"
                }
            ).addTo(map)
        };

        routeLines.banyuwangi.bindPopup(
            buildPopupHtml(
                "Rute Kendaraan",
                "access",
                "Jalur Banyuwangi → Pos Paltuding",
                "Via Kec. Licin & Tanjakan Erek-erek (±30–45 km)."
            )
        );
        routeLines.bondowoso.bindPopup(
            buildPopupHtml(
                "Rute Kendaraan",
                "access",
                "Jalur Bondowoso → Pos Paltuding",
                "Via Kec. Sempol & Kawah Wurung (±68–70 km)."
            )
        );
        routeLines.trail.bindPopup(
            buildPopupHtml(
                "Jalur Pendakian",
                "paltuding",
                "Pos Paltuding → Bibir Kawah Ijen",
                "Jalur jalan kaki ±3 km dengan durasi 1,5–2,5 jam."
            )
        );

        function highlightRoute(target) {
            const activeMap = {
                all: ["banyuwangi", "bondowoso", "trail"],
                kawah: ["trail"],
                paltuding: ["trail"],
                banyuwangi: ["banyuwangi"],
                bondowoso: ["bondowoso"]
            };
            const activeKeys = activeMap[target] || activeMap.all;

            Object.entries(routeLines).forEach(([key, line]) => {
                const isActive = activeKeys.includes(key);
                const isAll = target === "all";
                line.setStyle({
                    weight: isAll ? (key === "trail" ? 4.5 : 4) : (isActive ? 6 : 3),
                    opacity: isAll ? (key === "trail" ? 0.92 : 0.82) : (isActive ? 1 : 0.28)
                });
                if (isActive) line.bringToFront();
            });
        }

        let pendingMarker = null;
        map.on("moveend", () => {
            if (pendingMarker) {
                pendingMarker.openPopup();
                pendingMarker = null;
            }
        });

        const mapActiveBadge = document.getElementById("map-active-badge");
        const mapActiveText = document.getElementById("map-active-text");

        function updateMapActiveInfo(target) {
            if (!mapActiveBadge || !mapActiveText) return;
            if (target === "all") {
                mapActiveBadge.textContent = "Ikhtisar Kawasan";
                mapActiveText.textContent = "Menampilkan seluruh titik utama: Kawah Ijen (2.386 mdpl), Pos Paltuding (±1.850 mdpl), serta rute kendaraan dari Banyuwangi dan Bondowoso.";
            } else if (locations[target]) {
                mapActiveBadge.textContent = locations[target].tag;
                mapActiveText.textContent = locations[target].summary;
            }
        }

        mapButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-target");

                mapButtons.forEach(item => item.classList.remove("active"));
                btn.classList.add("active");
                highlightRoute(target);
                updateMapActiveInfo(target);

                if (target === "all") {
                    pendingMarker = null;
                    map.closePopup();
                    map.flyToBounds(allGroup.getBounds().pad(0.18), {
                        duration: prefersReducedMotion ? 0 : 1.2,
                        easeLinearity: 0.25
                    });
                } else if (locations[target]) {
                    const loc = locations[target];
                    const marker = markers[target];
                    if (map.getZoom() === loc.zoom && map.getCenter().distanceTo(loc.coords) < 20) {
                        pendingMarker = null;
                        marker.openPopup();
                    } else {
                        pendingMarker = marker;
                        map.flyTo(loc.coords, loc.zoom, {
                            duration: prefersReducedMotion ? 0 : 1.35,
                            easeLinearity: 0.25
                        });
                    }
                }
            });
        });
    } else if (mapElement) {
        mapElement.innerHTML = '<p class="map-fallback">Peta interaktif membutuhkan koneksi internet untuk memuat OpenStreetMap.</p>';
    }

    // Galeri Foto & Lightbox Modal Interaktif
    const galleryCards = document.querySelectorAll(".gallery-card[data-gallery-index]");
    const lightbox = document.getElementById("gallery-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxTag = document.getElementById("lightbox-tag");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxDesc = document.getElementById("lightbox-desc");
    const lightboxSource = document.getElementById("lightbox-source");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxCloseBtn = document.getElementById("lightbox-close");
    const lightboxPrevBtn = document.getElementById("lightbox-prev");
    const lightboxNextBtn = document.getElementById("lightbox-next");
    const lightboxBackdrop = document.querySelector("[data-lightbox-close]");

    const galleryItems = [
        {
            src: "Images/Gerbangkawahijen.jpg",
            alt: "Gerbang jalur pendakian Pos Paltuding Kawah Ijen",
            tag: "Titik Awal Pendakian",
            title: "Gerbang Pos Paltuding (±1.850 mdpl)",
            desc: "Gerbang resmi TWA Kawah Ijen tempat bertemunya jalur kendaraan dari arah Banyuwangi dan Bondowoso. Di sini pendaki melakukan pemeriksaan tiket online serta surat sehat sebelum mulai mendaki sekitar 3 km menuju bibir kawah.",
            sourceHtml: 'Sumber foto: <a href="https://commons.wikimedia.org/wiki/File:Gerbang_kawah_ijen.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (File:Gerbang kawah ijen.jpg)</a>'
        },
        {
            src: "Images/penambangbelerang.jpg",
            alt: "Penambang belerang tradisional dengan keranjang pikul dan headlamp di Kawah Ijen",
            tag: "Aktivitas Lokal",
            title: "Penambang Belerang Tradisional",
            desc: "Para penambang belerang bekerja di dasar kawah untuk memecah endapan sulfur kuning dari pipa solfatara, lalu memikul keranjang berisi puluhan kilogram belerang melewati jalur terjal berbatu.",
            sourceHtml: 'Sumber foto: <a href="https://www.pexels.com/id-id/foto/pria-laki-laki-lelaki-kedudukan-4579060/" target="_blank" rel="noopener noreferrer">ArtHouse Studio</a> via Pexels'
        },
        {
            src: "Images/souvenir.jpg",
            alt: "Aneka souvenir patung dan ukiran dari cetakan belerang Gunung Ijen",
            tag: "Kerajinan Lokal",
            title: "Souvenir Kerajinan Belerang",
            desc: "Bongkahan belerang hasil tambang sebagian diolah dan dicetak oleh warga maupun penambang menjadi aneka miniatur patung dan suvenir khas Kawah Ijen yang dijual di sekitar jalur maupun Pos Paltuding.",
            sourceHtml: 'Sumber foto: <a href="https://commons.wikimedia.org/wiki/File:Souvenir_belerang_atau_sulfur_Gunung_Ijen.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (File:Souvenir belerang atau sulfur Gunung Ijen.jpg)</a>'
        },
        {
            src: "Images/keretadorong.jpeg",
            alt: "Jasa kereta dorong atau troli penarik wisatawan di jalur tanjakan Kawah Ijen",
            tag: "Transportasi Jalur",
            title: "Jasa Kereta Dorong (Taksi Ijen)",
            desc: "Di sepanjang jalur pendakian yang menanjak, tersedia jasa kereta dorong beroda yang ditarik dan didorong oleh dua hingga tiga warga lokal untuk membantu wisatawan yang kelelahan naik maupun turun.",
            sourceHtml: 'Sumber foto: <a href="https://avax.news/fact/Mining_the_Devils_Gold.html" target="_blank" rel="noopener noreferrer">Claudio Sieber via AvaxNews</a>'
        },
        {
            src: "Images/kawahijen2.jpg",
            alt: "Panorama danau kawah asam berwarna hijau toska dan tebing putih Kawah Ijen",
            tag: "Panorama Pagi",
            title: "Panorama Danau Kawah Toska",
            desc: "Saat matahari mulai terbit dan kabut belerang menyingkap, warna hijau toska khas danau kaldera asam terbesar di dunia ini tampak kontras berpadu dengan dinding batuan vulkanik berwarna putih keabuan.",
            sourceHtml: 'Sumber foto: <a href="https://unsplash.com/photos/a-group-of-people-walking-up-a-hill-next-to-a-lake-glLwARLK_Fs" target="_blank" rel="noopener noreferrer">Esaias Tan</a> via Unsplash'
        },
        {
            src: "Images/bluefire2.jpg",
            alt: "Nyala api biru dari pembakaran gas belerang di kaldera Kawah Ijen pada malam hari",
            tag: "Fenomena Malam",
            title: "Panorama Api Biru (Blue Fire)",
            desc: "Nyala biru elektrik di dasar kaldera ini muncul dari pembakaran gas belerang bersuhu tinggi yang bertemu oksigen di udara. Fenomena ini hanya terlihat jelas pada kondisi gelap gulita antara pukul 02.00 hingga menjelang fajar.",
            sourceHtml: 'Sumber foto: <a href="https://commons.wikimedia.org/wiki/File:Blue_flames_in_the_Ijen_Caldera.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons (File:Blue flames in the Ijen Caldera.jpg)</a>'
        }
    ];

    if (lightbox && galleryCards.length > 0) {
        const lightboxBg = document.getElementById("lightbox-bg");
        let currentIndex = 0;
        let lastFocusedCard = null;
        let touchStartX = 0;

        function renderLightboxItem(index) {
            const item = galleryItems[index];
            if (!item) return;

            lightboxImg.classList.remove("is-ready");
            lightboxCaption.classList.remove("is-ready");

            lightboxImg.src = item.src;
            lightboxImg.alt = item.alt;
            if (lightboxBg) lightboxBg.style.backgroundImage = `url("${item.src}")`;
            lightboxTag.textContent = item.tag;
            lightboxCounter.textContent = `${index + 1} / ${galleryItems.length}`;
            lightboxTitle.textContent = item.title;
            lightboxDesc.textContent = item.desc;
            lightboxSource.innerHTML = item.sourceHtml;

            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    lightboxImg.classList.add("is-ready");
                    lightboxCaption.classList.add("is-ready");
                });
            });
        }

        function openLightbox(index, triggerEl) {
            currentIndex = (index + galleryItems.length) % galleryItems.length;
            lastFocusedCard = triggerEl || null;
            lightbox.hidden = false;
            document.body.style.overflow = "hidden";

            window.requestAnimationFrame(() => {
                lightbox.classList.add("is-open");
                renderLightboxItem(currentIndex);
            });

            if (lightboxCloseBtn) {
                lightboxCloseBtn.focus({ preventScroll: true });
            }
        }

        function closeLightbox() {
            if (lightbox.hidden) return;
            lightbox.classList.remove("is-open");
            lightboxImg.classList.remove("is-ready");
            lightboxCaption.classList.remove("is-ready");
            document.body.style.overflow = "";

            const finishClose = () => {
                lightbox.hidden = true;
                if (lastFocusedCard) {
                    lastFocusedCard.focus({ preventScroll: true });
                }
            };

            if (prefersReducedMotion) {
                finishClose();
            } else {
                window.setTimeout(finishClose, 220);
            }
        }

        function showPrev() {
            currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
            renderLightboxItem(currentIndex);
        }

        function showNext() {
            currentIndex = (currentIndex + 1) % galleryItems.length;
            renderLightboxItem(currentIndex);
        }

        galleryCards.forEach(card => {
            card.addEventListener("click", () => {
                const idx = parseInt(card.getAttribute("data-gallery-index"), 10);
                if (!Number.isNaN(idx)) {
                    openLightbox(idx, card);
                }
            });
        });

        if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
        if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
        if (lightboxPrevBtn) lightboxPrevBtn.addEventListener("click", showPrev);
        if (lightboxNextBtn) lightboxNextBtn.addEventListener("click", showNext);

        document.addEventListener("keydown", e => {
            if (lightbox.hidden) return;
            if (e.key === "Escape") {
                closeLightbox();
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                showPrev();
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                showNext();
            }
        });

        lightbox.addEventListener("touchstart", e => {
            if (e.changedTouches && e.changedTouches.length > 0) {
                touchStartX = e.changedTouches[0].clientX;
            }
        }, { passive: true });

        lightbox.addEventListener("touchend", e => {
            if (!e.changedTouches || e.changedTouches.length === 0) return;
            const deltaX = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(deltaX) > 45) {
                if (deltaX > 0) {
                    showPrev();
                } else {
                    showNext();
                }
            }
        }, { passive: true });
    }

    // FAQ Accordion Minimalis (Satu Pertanyaan Terbuka dalam Satu Waktu)
    const faqItems = document.querySelectorAll(".faq-item");
    if (faqItems.length > 0) {
        faqItems.forEach(item => {
            const btn = item.querySelector(".faq-question");
            const answer = item.querySelector(".faq-answer");
            if (!btn || !answer) return;

            btn.addEventListener("click", () => {
                const isAlreadyOpen = item.classList.contains("is-open");

                faqItems.forEach(other => {
                    const otherBtn = other.querySelector(".faq-question");
                    const otherAnswer = other.querySelector(".faq-answer");
                    other.classList.remove("is-open");
                    if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
                    if (otherAnswer) otherAnswer.setAttribute("aria-hidden", "true");
                });

                if (!isAlreadyOpen) {
                    item.classList.add("is-open");
                    btn.setAttribute("aria-expanded", "true");
                    answer.setAttribute("aria-hidden", "false");
                }
            });
        });
    }
});
