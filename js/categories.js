// ==================== CHARGER PRODUITS ====================
function chargerProduits() {
    // Charger depuis localStorage en priorité
    const produitsStorage = localStorage.getItem("products");
    if (produitsStorage) {
        window.products = JSON.parse(produitsStorage);
    }
    // Sinon garder les produits par défaut de data/products.js
}

// ==================== AFFICHER CATÉGORIES ====================
document.addEventListener("DOMContentLoaded", () => {
    // Important : charger les produits d'abord
    chargerProduits();
    
    initialiserEnTete();
    mettreAJourCompteurPanier();
    afficherToutesLesCategories();
    initialiserRecherche();
});

function afficherToutesLesCategories() {
    const produits = window.products || [];
    const conteneur = document.getElementById("categoriesContainer");

    if (produits.length === 0) {
        if (conteneur) {
            conteneur.innerHTML = "<p style='text-align: center; padding: 40px; color: #666;'>Aucun produit chargé.</p>";
        }
        return;
    }

    // Obtenir la recherche
    const champRecherche = document.getElementById("globalSearch");
    const recherche = champRecherche ? champRecherche.value.toLowerCase() : "";

    // Grouper par catégorie
    const categories = {};
    produits.forEach(p => {
        const cat = p.category || "Autres";
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(p);
    });

    // Filtrer par recherche
    let categoriesFiltrees = {};
    Object.keys(categories).forEach(cat => {
        let filtres = categories[cat];
        if (recherche) {
            filtres = filtres.filter(p => 
                (p.title || "").toLowerCase().includes(recherche) ||
                (p.short || "").toLowerCase().includes(recherche)
            );
        }
        if (filtres.length > 0) {
            categoriesFiltrees[cat] = filtres;
        }
    });

    if (Object.keys(categoriesFiltrees).length === 0) {
        if (conteneur) {
            conteneur.innerHTML = "<p style='text-align: center; padding: 40px; color: #666;'>Aucune application trouvée.</p>";
        }
        return;
    }

    // Afficher les catégories
    if (conteneur) {
        conteneur.innerHTML = Object.keys(categoriesFiltrees)
            .sort()
            .map(categorie => {
                const articles = categoriesFiltrees[categorie];
                return `
                    <section class="category-section">
                        <h2 class="category-heading">${categorie} (${articles.length})</h2>
                        <div class="grid">
                            ${articles.map(p => `
                                <div class="card">
                                    <img src="${p.img || 'images/placeholder.png'}" alt="${p.title}">
                                    <h3>${p.title}</h3>
                                    <p>${p.short || ''}</p>
                                    <p class="price">${p.price} FCFA</p>
                                    <p>⭐ ${p.rating || '—'}</p>
                                    <button class="btn" onclick="ajouterAuPanier(${p.id})">Ajouter au panier</button>
                                    <a href="product.html?id=${p.id}" class="btn btn-secondary">Voir détails</a>
                                </div>
                            `).join("")}
                        </div>
                    </section>
                `;
            })
            .join("");
    }
}

// ==================== INITIALISER RECHERCHE ====================
function initialiserRecherche() {
    const champRecherche = document.getElementById("globalSearch");
    if (champRecherche) {
        champRecherche.addEventListener("input", afficherToutesLesCategories);
    }
}

// ==================== INITIALISER EN-TÊTE ====================
function initialiserEnTete() {
    const liens = document.querySelectorAll('.main-nav .nav-link');
    const urlCourante = location.pathname.split('/').pop() || 'index.html';
    
    liens.forEach(lien => {
        const href = lien.getAttribute('href') || '';
        const estActif = href === urlCourante || (urlCourante === '' && href === 'index.html');
        lien.classList.toggle('active', estActif);
    });
}

// ==================== COMPTEUR PANIER ====================
function mettreAJourCompteurPanier() {
    const compteur = document.getElementById('cartCount');
    if (compteur) {
        const panier = JSON.parse(localStorage.getItem('panier') || '[]');
        const nombre = panier.reduce((total, article) => total + (article.qty || 0), 0);
        compteur.innerText = nombre;
    }
}

// ==================== AJOUTER AU PANIER ====================
function ajouterAuPanier(id) {
    const panier = JSON.parse(localStorage.getItem('panier') || '[]');
    const article = panier.find(p => p.id === id);
    
    if (article) {
        article.qty++;
    } else {
        panier.push({ id, qty: 1 });
    }
    
    localStorage.setItem('panier', JSON.stringify(panier));
    mettreAJourCompteurPanier();
    alert("✅ Produit ajouté au panier !");
}