
/* ==========================================
   MENÚ DIGITAL - RESTAURANTE
   JavaScript principal
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ELEMENTOS PRINCIPALES
    // ==========================================

    const header = document.querySelector(".header");
    const navbar = document.querySelector(".navbar");
    const menuSections = document.querySelectorAll(".menu-section");
    const drinkCategories = document.querySelectorAll(".drink-category");
    const productCards = document.querySelectorAll(".product-card");
    const foodCards = document.querySelectorAll(".food-card");


    // ==========================================
    // 1. EFECTO DEL ENCABEZADO AL DESPLAZARSE
    // ==========================================

    window.addEventListener("scroll", () => {

        if (window.scrollY > 50) {
            header.classList.add("header-scrolled");
        } else {
            header.classList.remove("header-scrolled");
        }

    });


    // ==========================================
    // 2. NAVEGACIÓN SUAVE
    // ==========================================

    const allNavigationLinks = document.querySelectorAll(
        '.navbar a, .category-navigation a, .btn'
    );

    allNavigationLinks.forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || !targetId.startsWith("#")) return;

            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });


    // ==========================================
    // 3. ANIMACIONES AL APARECER EN PANTALLA
    // ==========================================

    const animatedElements = document.querySelectorAll(
        ".product-card, .food-card, .section-title"
    );

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver((entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12
        });

        animatedElements.forEach(element => {

            element.classList.add("scroll-animation");

            observer.observe(element);

        });

    } else {

        animatedElements.forEach(element => {
            element.classList.add("visible");
        });

    }


    // ==========================================
    // 4. BOTÓN PARA VOLVER AL INICIO
    // ==========================================

    const backToTop = document.createElement("button");

    backToTop.className = "back-to-top";
    backToTop.innerHTML = "↑";
    backToTop.setAttribute("aria-label", "Volver al inicio");

    document.body.appendChild(backToTop);

    window.addEventListener("scroll", () => {

        if (window.scrollY > 400) {

            backToTop.classList.add("show");

        } else {

            backToTop.classList.remove("show");

        }

    });

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // ==========================================
    // 5. BUSCADOR DEL CATÁLOGO
    // ==========================================

    const searchContainer = document.createElement("div");

    searchContainer.className = "search-container";

    searchContainer.innerHTML = `
        <div class="search-box">
            <span class="search-icon">⌕</span>

            <input
                type="search"
                id="menuSearch"
                placeholder="Buscar bebidas, marcas, salsas o postres..."
                autocomplete="off"
                aria-label="Buscar en el menú"
            >

            <button id="clearSearch" type="button" aria-label="Limpiar búsqueda">
                ✕
            </button>
        </div>

        <p id="searchResults" aria-live="polite"></p>
    `;

    const beveragesSection = document.querySelector("#bebidas");

    beveragesSection.insertBefore(
        searchContainer,
        beveragesSection.querySelector(".category-navigation")
    );

    const searchInput = document.querySelector("#menuSearch");
    const clearSearch = document.querySelector("#clearSearch");
    const searchResults = document.querySelector("#searchResults");

    const allProducts = [
        ...productCards,
        ...foodCards
    ];

    function normalizeText(text) {

        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();

    }

    function searchMenu() {

        const searchValue = normalizeText(searchInput.value);

        let visibleProducts = 0;

        allProducts.forEach(card => {

            const cardText = normalizeText(card.textContent);

            const matches = cardText.includes(searchValue);

            card.style.display = matches ? "" : "none";

            if (matches) {
                visibleProducts++;
            }

        });

        // Ocultar categorías vacías

        drinkCategories.forEach(category => {

            const visibleCards = category.querySelectorAll(
                ".product-card:not([style*='display: none'])"
            );

            category.style.display =
                searchValue === "" || visibleCards.length > 0
                    ? ""
                    : "none";

        });

        // Mostrar u ocultar secciones de alimentos

        foodCards.forEach(card => {

            const parent = card.closest(".menu-section");

            if (parent) {

                const visibleCards = parent.querySelectorAll(
                    ".food-card:not([style*='display: none'])"
                );

                parent.style.display =
                    searchValue === "" || visibleCards.length > 0
                        ? ""
                        : "none";

            }

        });

        // Ocultar navegación de bebidas durante búsqueda

        document.querySelector(".category-navigation").style.display =
            searchValue === "" ? "flex" : "none";

        // Mostrar resultados

        if (searchValue === "") {

            searchResults.textContent = "";

        } else if (visibleProducts > 0) {

            searchResults.textContent =
                `${visibleProducts} resultado(s) encontrado(s)`;

        } else {

            searchResults.textContent =
                "No encontramos resultados. Intenta con otro nombre.";

        }

    }

    searchInput.addEventListener("input", searchMenu);

    clearSearch.addEventListener("click", () => {

        searchInput.value = "";

        searchMenu();

        searchInput.focus();

    });


    // ==========================================
    // 6. FILTROS DE CATEGORÍAS
    // ==========================================

    const categoryLinks = document.querySelectorAll(
        ".category-navigation a"
    );

    categoryLinks.forEach(link => {

        link.addEventListener("click", () => {

            // Limpiar búsqueda al cambiar de categoría

            searchInput.value = "";

            searchMenu();

        });

    });


    // ==========================================
    // 7. VENTANA AMPLIADA DE PRODUCTOS
    // ==========================================

    const modal = document.createElement("div");

    modal.className = "product-modal";

    modal.innerHTML = `
        <div class="modal-content">

            <button class="modal-close" aria-label="Cerrar ventana">
                &times;
            </button>

            <span class="modal-category"></span>

            <h2 class="modal-title"></h2>

            <p class="modal-description"></p>

        </div>
    `;

    document.body.appendChild(modal);

    const modalTitle = modal.querySelector(".modal-title");
    const modalDescription = modal.querySelector(".modal-description");
    const modalCategory = modal.querySelector(".modal-category");
    const modalClose = modal.querySelector(".modal-close");

    function openModal(card) {

        const title = card.querySelector("h3, h4");
        const description = card.querySelector("p");

        const parentCategory = card.closest(".drink-category, .menu-section");

        let categoryName = "Menú";

        if (parentCategory) {

            const categoryTitle = parentCategory.querySelector("h3, h2");

            if (categoryTitle) {
                categoryName = categoryTitle.textContent;
            }

        }

        modalTitle.textContent = title
            ? title.textContent
            : "Producto";

        modalDescription.textContent = description
            ? description.textContent
            : "Consulta con nuestro personal para conocer más detalles.";

        modalCategory.textContent = categoryName;

        modal.classList.add("active");

        document.body.classList.add("modal-open");

        modalClose.focus();

    }

    function closeModal() {

        modal.classList.remove("active");

        document.body.classList.remove("modal-open");

    }

    [...productCards, ...foodCards].forEach(card => {

        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", "Ver detalles del producto");

        card.addEventListener("click", () => {

            if (searchInput.value.trim() !== "" && card.style.display === "none") {
                return;
            }

            openModal(card);

        });

        card.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openModal(card);

            }

        });

    });

    modalClose.addEventListener("click", closeModal);

    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeModal();
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeModal();
        }

    });


    // ==========================================
    // 8. DESTACAR CATEGORÍA ACTUAL
    // ==========================================

    const sectionLinks = document.querySelectorAll(
        ".navbar a, .category-navigation a"
    );

    if ("IntersectionObserver" in window) {

        const sectionObserver = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const currentId = "#" + entry.target.id;

                    sectionLinks.forEach(link => {

                        link.classList.toggle(
                            "active",
                            link.getAttribute("href") === currentId
                        );

                    });

                }

            });

        }, {
            rootMargin: "-20% 0px -65% 0px"
        });

        document.querySelectorAll(
            "#inicio, #bebidas, #salsas, #postres, .drink-category"
        ).forEach(section => {

            sectionObserver.observe(section);

        });

    }


    // ==========================================
    // 9. AÑO AUTOMÁTICO DEL COPYRIGHT
    // ==========================================

    const copyright = document.querySelector(".footer span");

    if (copyright) {

        copyright.textContent =
            `© ${new Date().getFullYear()} Todos los derechos reservados.`;

    }


    // ==========================================
    // 10. MENSAJE DE BIENVENIDA EN CONSOLA
    // ==========================================

    console.log(
        "%c Bienvenido al menú digital ",
        "background: #c6a15b; color: #11100e; font-size: 16px; padding: 10px;"
    );

    console.log("Menú cargado correctamente.");

});


/* ==========================================
   ESTILOS DINÁMICOS GENERADOS POR JS
========================================== */

const dynamicStyles = document.createElement("style");

dynamicStyles.textContent = `

    /* ENCABEZADO */

    .header {
        transition: background 0.3s, box-shadow 0.3s;
    }

    .header-scrolled {
        background: rgba(11, 10, 9, 0.98);
        box-shadow: 0 5px 25px rgba(0, 0, 0, 0.4);
    }


    /* NAVEGACIÓN ACTIVA */

    .navbar a.active,
    .category-navigation a.active {
        color: #e2c98d;
    }


    /* ANIMACIONES */

    .scroll-animation {
        opacity: 0;
        transform: translateY(25px);
        transition: opacity 0.7s ease, transform 0.7s ease;
    }

    .scroll-animation.visible {
        opacity: 1;
        transform: translateY(0);
    }


    /* BUSCADOR */

    .search-container {
        max-width: 750px;
        margin: 0 auto 65px;
    }

    .search-box {
        display: flex;
        align-items: center;
        border: 1px solid rgba(198, 161, 91, 0.4);
        background: #201e1a;
        padding: 5px 18px;
        transition: 0.3s;
    }

    .search-box:focus-within {
        border-color: #e2c98d;
        box-shadow: 0 0 15px rgba(198, 161, 91, 0.12);
    }

    .search-icon {
        color: #c6a15b;
        font-size: 28px;
        margin-right: 12px;
    }

    .search-box input {
        width: 100%;
        padding: 16px 5px;
        border: none;
        outline: none;
        background: transparent;
        color: #f5efe3;
        font-family: 'Montserrat', sans-serif;
        font-size: 12px;
    }

    .search-box input::placeholder {
        color: #928b80;
    }

    #clearSearch {
        background: none;
        border: none;
        color: #c6a15b;
        font-size: 18px;
        cursor: pointer;
        padding: 8px;
        transition: 0.3s;
    }

    #clearSearch:hover {
        color: white;
        transform: rotate(90deg);
    }

    #searchResults {
        color: #c6a15b;
        font-size: 11px;
        margin-top: 12px;
        text-align: center;
    }


    /* BOTÓN VOLVER AL INICIO */

    .back-to-top {
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 48px;
        height: 48px;
        background: #c6a15b;
        color: #11100e;
        border: none;
        font-size: 25px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transform: translateY(15px);
        transition: 0.3s;
        z-index: 999;
    }

    .back-to-top.show {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
    }

    .back-to-top:hover {
        background: #e2c98d;
        transform: translateY(-5px);
    }


    /* VENTANA DE PRODUCTOS */

    .product-modal {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.85);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        opacity: 0;
        visibility: hidden;
        transition: 0.3s;
        z-index: 2000;
        backdrop-filter: blur(8px);
    }

    .product-modal.active {
        opacity: 1;
        visibility: visible;
    }

    .modal-content {
        width: 100%;
        max-width: 500px;
        background: #201e1a;
        border: 1px solid #c6a15b;
        padding: 55px 35px;
        text-align: center;
        position: relative;
        transform: translateY(25px);
        transition: 0.3s;
    }

    .product-modal.active .modal-content {
        transform: translateY(0);
    }

    .modal-close {
        position: absolute;
        top: 12px;
        right: 18px;
        border: none;
        background: none;
        color: #c6a15b;
        font-size: 32px;
        cursor: pointer;
    }

    .modal-close:hover {
        color: white;
    }

    .modal-category {
        display: block;
        color: #c6a15b;
        font-size: 10px;
        letter-spacing: 4px;
        text-transform: uppercase;
        margin-bottom: 15px;
    }

    .modal-title {
        font-family: 'Cormorant Garamond', serif;
        color: #e2c98d;
        font-size: 38px;
        margin-bottom: 20px;
    }

    .modal-description {
        color: #b7b0a4;
        font-size: 13px;
        line-height: 2;
    }

    .modal-open {
        overflow: hidden;
    }


    /* TARJETAS INTERACTIVAS */

    .product-card,
    .food-card {
        cursor: pointer;
    }

    .product-card:focus-visible,
    .food-card:focus-visible,
    .modal-close:focus-visible,
    .back-to-top:focus-visible {
        outline: 2px solid #e2c98d;
        outline-offset: 4px;
    }


    /* RESPONSIVE */

    @media (max-width: 768px) {

        .search-container {
            margin-bottom: 45px;
        }

        .search-box input {
            font-size: 11px;
        }

        .back-to-top {
            width: 42px;
            height: 42px;
            right: 18px;
            bottom: 18px;
        }

        .modal-content {
            padding: 50px 23px;
        }

        .modal-title {
            font-size: 32px;
        }

    }

    @media (prefers-reduced-motion: reduce) {

        .scroll-animation {
            opacity: 1;
            transform: none;
            transition: none;
        }

        .product-modal,
        .modal-content {
            transition: none;
        }

    }

`;

document.head.appendChild(dynamicStyles);
