// ==================== INITIALISATION GLOBALE ====================
let adminData = {
    commandes: JSON.parse(localStorage.getItem("adminCommandes")) || [],
    utilisateurs: JSON.parse(localStorage.getItem("adminUtilisateurs")) || []
};

let produitEnEdition = null;

// ==================== VÉRIFICATION AUTHENTIFICATION ====================
document.addEventListener("DOMContentLoaded", () => {
    verifierAuthentification();
    chargerTableauDeBord();
    initialiserNavigation();
    initialiserFormulaires();
    initialiserFiltres();
    // Important : charger les produits au démarrage
    afficherProduits();
});

function verifierAuthentification() {
    const adminConnecte = localStorage.getItem("adminConnecte");
    if (!adminConnecte) {
        location.href = "login.html";
        return;
    }
    const username = localStorage.getItem("adminUsername") || "Admin";
    document.getElementById("admin-username").textContent = username;
}

// ==================== NAVIGATION ====================
function initialiserNavigation() {
    const navItems = document.querySelectorAll(".nav-item[data-page]");
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            afficherPage(page);
            navItems.forEach(n => n.classList.remove("active"));
            item.classList.add("active");
        });
    });
}

function afficherPage(pageId) {
    // Masquer toutes les pages
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    // Afficher la page sélectionnée
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add("active");
    }

    // Mettre à jour le titre
    const titres = {
        "dashboard": "Tableau de bord",
        "produits": "Gestion des produits",
        "commandes": "Gestion des commandes",
        "utilisateurs": "Gestion des utilisateurs",
        "analytics": "Statistiques et Analytics",
        "parametres": "Paramètres du site"
    };
    document.getElementById("page-title").textContent = titres[pageId] || pageId;

    // Rafraîchir les données de la page
    if (pageId === "dashboard") {
        chargerTableauDeBord();
    } else if (pageId === "produits") {
        afficherProduits();
    } else if (pageId === "commandes") {
        afficherCommandes();
    } else if (pageId === "utilisateurs") {
        afficherUtilisateurs();
    }
}

// ==================== TABLEAU DE BORD ====================
function chargerTableauDeBord() {
    const produits = obtenirProduits();
    const commandes = adminData.commandes;

    // Mettre à jour les statistiques
    document.getElementById("total-produits").textContent = produits.length;
    document.getElementById("total-commandes").textContent = commandes.length;
    document.getElementById("total-users").textContent = adminData.utilisateurs.length;

    // Calculer les revenus
    const revenus = commandes.reduce((total, cmd) => total + (cmd.montant || 0), 0);
    document.getElementById("total-revenus").textContent = revenus.toLocaleString() + " FCFA";

    afficherProduitPopulaires();
    afficherDernieresCommandes();
}

function afficherProduitPopulaires() {
    const produits = obtenirProduits().slice(0, 5);
    const conteneur = document.getElementById("popular-products");

    if (produits.length === 0) {
        conteneur.innerHTML = "<p style='text-align: center; color: #999; padding: 20px;'>Aucun produit</p>";
        return;
    }

    conteneur.innerHTML = produits.map(p => `
        <div class="recent-item">
            <div class="recent-item-info">
                <h4>${p.title}</h4>
                <p>${p.category}</p>
            </div>
            <div class="recent-item-meta">
                <strong>${p.price} FCFA</strong>
                <p>⭐ ${p.rating || "—"}</p>
            </div>
        </div>
    `).join("");
}

function afficherDernieresCommandes() {
    const conteneur = document.getElementById("recent-commandes");
    const commandes = adminData.commandes.slice(0, 5);

    if (commandes.length === 0) {
        conteneur.innerHTML = "<p style='text-align: center; color: #999; padding: 20px;'>Aucune commande pour le moment</p>";
        return;
    }

    conteneur.innerHTML = commandes.map(cmd => `
        <div class="recent-item">
            <div class="recent-item-info">
                <h4>Commande #${cmd.id}</h4>
                <p>${cmd.client}</p>
            </div>
            <div class="recent-item-meta">
                <strong>${cmd.montant} FCFA</strong>
                <p><span class="status-badge status-${cmd.statut}">${capitalizeStatut(cmd.statut)}</span></p>
            </div>
        </div>
    `).join("");
}

// ==================== UTILITAIRES PRODUITS ====================
function obtenirProduits() {
    // Charger depuis localStorage en priorité, sinon depuis window.products
    const produitsStorage = localStorage.getItem("products");
    if (produitsStorage) {
        return JSON.parse(produitsStorage);
    }
    return window.products || [];
}

function sauvegarderProduits(produits) {
    // Sauvegarder dans localStorage
    localStorage.setItem("products", JSON.stringify(produits));
    // Aussi mettre à jour window.products pour les autres scripts
    window.products = produits;
}

// ==================== GESTION PRODUITS ====================
function afficherProduits() {
    const produits = obtenirProduits();
    const tbody = document.getElementById("produits-tbody");

    if (produits.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #999;'>Aucun produit</td></tr>";
        return;
    }

    tbody.innerHTML = produits.map(p => `
        <tr>
            <td>#${p.id}</td>
            <td><strong>${p.title}</strong></td>
            <td>${p.category}</td>
            <td>${p.price} FCFA</td>
            <td>⭐ ${p.rating || "—"}</td>
            <td>
                <div class="btn-actions">
                    <button class="btn btn-secondary btn-small" onclick="editerProduit(${p.id})">✏️ Éditer</button>
                    <button class="btn btn-danger btn-small" onclick="supprimerProduit(${p.id})">🗑️ Supprimer</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function ouvrirModalProduit() {
    produitEnEdition = null;
    document.getElementById("modal-title").textContent = "➕ Ajouter un produit";
    document.getElementById("form-produit").reset();
    document.getElementById("modalProduit").classList.remove("hidden");
}

function editerProduit(id) {
    const produit = obtenirProduits().find(p => p.id === id);
    if (!produit) return;

    produitEnEdition = id;
    document.getElementById("modal-title").textContent = "✏️ Éditer le produit";
    document.getElementById("prod-title").value = produit.title;
    document.getElementById("prod-short").value = produit.short || "";
    document.getElementById("prod-category").value = produit.category;
    document.getElementById("prod-price").value = produit.price;
    document.getElementById("prod-rating").value = produit.rating || "";
    document.getElementById("prod-img").value = produit.img || "";
    document.getElementById("modalProduit").classList.remove("hidden");
}

function fermerModalProduit() {
    document.getElementById("modalProduit").classList.add("hidden");
    produitEnEdition = null;
}

function supprimerProduit(id) {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
        let produits = obtenirProduits();
        produits = produits.filter(p => p.id !== id);
        sauvegarderProduits(produits);
        afficherProduits();
        alert("✅ Produit supprimé avec succès !");
    }
}

// ==================== GESTION COMMANDES ====================
function afficherCommandes() {
    const commandes = adminData.commandes;
    const tbody = document.getElementById("commandes-tbody");

    if (commandes.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #999;'>Aucune commande</td></tr>";
        return;
    }

    tbody.innerHTML = commandes.map(c => `
        <tr>
            <td><strong>#${c.id}</strong></td>
            <td>${c.client}</td>
            <td>${c.montant} FCFA</td>
            <td><span class="status-badge status-${c.statut}">${capitalizeStatut(c.statut)}</span></td>
            <td>${c.date}</td>
            <td>
                <button class="btn btn-secondary btn-small" onclick="changerStatutCommande(${c.id})">Modifier</button>
            </td>
        </tr>
    `).join("");
}

function capitalizeStatut(statut) {
    const statuts = {
        "pending": "En attente",
        "processing": "En traitement",
        "shipped": "Expédié",
        "delivered": "Livré",
        "cancelled": "Annulé"
    };
    return statuts[statut] || statut;
}

function changerStatutCommande(id) {
    const commande = adminData.commandes.find(c => c.id === id);
    if (!commande) return;

    const statuts = ["pending", "processing", "shipped", "delivered", "cancelled"];
    const nouveauStatut = prompt(
        `Statut actuel: ${capitalizeStatut(commande.statut)}\n\nNouveau statut:\n${statuts.map(s => s + " (" + capitalizeStatut(s) + ")").join("\n")}`,
        commande.statut
    );

    if (nouveauStatut && statuts.includes(nouveauStatut)) {
        commande.statut = nouveauStatut;
        localStorage.setItem("adminCommandes", JSON.stringify(adminData.commandes));
        afficherCommandes();
        alert("✅ Statut mis à jour !");
    } else if (nouveauStatut) {
        alert("❌ Statut invalide !");
    }
}

// ==================== GESTION UTILISATEURS ====================
function afficherUtilisateurs() {
    const utilisateurs = adminData.utilisateurs;
    const tbody = document.getElementById("utilisateurs-tbody");

    if (utilisateurs.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #999;'>Aucun utilisateur</td></tr>";
        return;
    }

    tbody.innerHTML = utilisateurs.map(u => `
        <tr>
            <td><strong>#${u.id}</strong></td>
            <td>${u.nom}</td>
            <td>${u.email}</td>
            <td>${u.telephone || "—"}</td>
            <td>${u.commandes || 0}</td>
            <td>
                <div class="btn-actions">
                    <button class="btn btn-secondary btn-small" onclick="voirUtilisateur(${u.id})">Voir</button>
                    <button class="btn btn-danger btn-small" onclick="supprimerUtilisateur(${u.id})">Supprimer</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function voirUtilisateur(id) {
    const utilisateur = adminData.utilisateurs.find(u => u.id === id);
    if (utilisateur) {
        alert(`Détails utilisateur:\n\nNom: ${utilisateur.nom}\nEmail: ${utilisateur.email}\nTéléphone: ${utilisateur.telephone}\nCommandes: ${utilisateur.commandes}`);
    }
}

function supprimerUtilisateur(id) {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
        adminData.utilisateurs = adminData.utilisateurs.filter(u => u.id !== id);
        localStorage.setItem("adminUtilisateurs", JSON.stringify(adminData.utilisateurs));
        afficherUtilisateurs();
        alert("✅ Utilisateur supprimé !");
    }
}

// ==================== FORMULAIRES ====================
function initialiserFormulaires() {
    // Formulaire produit
    const formProduit = document.getElementById("form-produit");
    if (formProduit) {
        formProduit.addEventListener("submit", (e) => {
            e.preventDefault();

            const title = document.getElementById("prod-title").value.trim();
            const short = document.getElementById("prod-short").value.trim();
            const category = document.getElementById("prod-category").value;
            const price = parseInt(document.getElementById("prod-price").value);
            const rating = parseFloat(document.getElementById("prod-rating").value);
            const img = document.getElementById("prod-img").value || "images/placeholder.jpg";

            if (!title || !category || !price) {
                alert("❌ Veuillez remplir tous les champs obligatoires !");
                return;
            }

            let produits = obtenirProduits();

            const newProd = {
                id: produitEnEdition || (Math.max(...produits.map(p => p.id || 0), 0) + 1),
                title,
                short,
                category,
                price,
                rating: rating || 0,
                img
            };

            if (produitEnEdition) {
                // Modification
                const index = produits.findIndex(p => p.id === produitEnEdition);
                if (index !== -1) {
                    produits[index] = newProd;
                }
            } else {
                // Ajout
                produits.push(newProd);
            }

            // IMPORTANT : Sauvegarder dans localStorage
            sauvegarderProduits(produits);
            
            afficherProduits();
            fermerModalProduit();
            chargerTableauDeBord(); // Actualiser le tableau de bord
            alert("✅ Produit " + (produitEnEdition ? "modifié" : "ajouté") + " avec succès !");
        });
    }

    // Formulaire paramètres
    const formSettings = document.getElementById("settings-form");
    if (formSettings) {
        formSettings.addEventListener("submit", (e) => {
            e.preventDefault();
            alert("✅ Paramètres enregistrés avec succès !");
        });
    }
}

// ==================== FILTRES ====================
function initialiserFiltres() {
    // Recherche produits
    const searchProduit = document.getElementById("search-produit");
    if (searchProduit) {
        searchProduit.addEventListener("input", filtrerProduits);
    }

    // Filtre catégorie
    const filterCategorie = document.getElementById("filter-categorie");
    if (filterCategorie) {
        filterCategorie.addEventListener("change", filtrerProduits);
    }

    // Recherche utilisateurs
    const searchUser = document.getElementById("search-user");
    if (searchUser) {
        searchUser.addEventListener("input", filtrerUtilisateurs);
    }

    // Filtre statut commandes
    const filterStatut = document.getElementById("filter-statut");
    if (filterStatut) {
        filterStatut.addEventListener("change", filtrerCommandes);
    }
}

function filtrerProduits() {
    const recherche = (document.getElementById("search-produit")?.value || "").toLowerCase();
    const categorie = document.getElementById("filter-categorie")?.value || "";

    let produits = obtenirProduits();
    let filtres = produits.filter(p => {
        const matchRecherche = (p.title || "").toLowerCase().includes(recherche) || 
                              (p.short || "").toLowerCase().includes(recherche);
        const matchCategorie = !categorie || p.category === categorie;
        return matchRecherche && matchCategorie;
    });

    const tbody = document.getElementById("produits-tbody");
    if (filtres.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #999;'>Aucun produit trouvé</td></tr>";
        return;
    }

    tbody.innerHTML = filtres.map(p => `
        <tr>
            <td>#${p.id}</td>
            <td><strong>${p.title}</strong></td>
            <td>${p.category}</td>
            <td>${p.price} FCFA</td>
            <td>⭐ ${p.rating || "—"}</td>
            <td>
                <div class="btn-actions">
                    <button class="btn btn-secondary btn-small" onclick="editerProduit(${p.id})">✏️ Éditer</button>
                    <button class="btn btn-danger btn-small" onclick="supprimerProduit(${p.id})">🗑️ Supprimer</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function filtrerUtilisateurs() {
    const recherche = (document.getElementById("search-user")?.value || "").toLowerCase();
    let filtres = adminData.utilisateurs.filter(u => 
        (u.nom || "").toLowerCase().includes(recherche) || 
        (u.email || "").toLowerCase().includes(recherche)
    );

    if (filtres.length === 0) {
        document.getElementById("utilisateurs-tbody").innerHTML = 
            "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #999;'>Aucun utilisateur trouvé</td></tr>";
        return;
    }

    const tbody = document.getElementById("utilisateurs-tbody");
    tbody.innerHTML = filtres.map(u => `
        <tr>
            <td><strong>#${u.id}</strong></td>
            <td>${u.nom}</td>
            <td>${u.email}</td>
            <td>${u.telephone || "—"}</td>
            <td>${u.commandes || 0}</td>
            <td>
                <div class="btn-actions">
                    <button class="btn btn-secondary btn-small" onclick="voirUtilisateur(${u.id})">Voir</button>
                    <button class="btn btn-danger btn-small" onclick="supprimerUtilisateur(${u.id})">Supprimer</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function filtrerCommandes() {
    const statut = document.getElementById("filter-statut")?.value || "";
    let filtres = adminData.commandes;
    
    if (statut) {
        filtres = filtres.filter(c => c.statut === statut);
    }

    if (filtres.length === 0) {
        document.getElementById("commandes-tbody").innerHTML = 
            "<tr><td colspan='6' style='text-align: center; padding: 20px; color: #999;'>Aucune commande trouvée</td></tr>";
        return;
    }

    const tbody = document.getElementById("commandes-tbody");
    tbody.innerHTML = filtres.map(c => `
        <tr>
            <td><strong>#${c.id}</strong></td>
            <td>${c.client}</td>
            <td>${c.montant} FCFA</td>
            <td><span class="status-badge status-${c.statut}">${capitalizeStatut(c.statut)}</span></td>
            <td>${c.date}</td>
            <td>
                <button class="btn btn-secondary btn-small" onclick="changerStatutCommande(${c.id})">Modifier</button>
            </td>
        </tr>
    `).join("");
}

// ==================== DÉCONNEXION ====================
function deconnexion() {
    if (confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) {
        localStorage.removeItem("adminConnecte");
        localStorage.removeItem("adminUsername");
        location.href = "login.html";
    }
}

// ==================== UTILITAIRES ====================
// Fermer le modal en cliquant dehors
document.addEventListener("click", (e) => {
    const modal = document.getElementById("modalProduit");
    if (modal && e.target === modal) {
        fermerModalProduit();
    }
});

// Fermer le modal avec la touche Échap
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        fermerModalProduit();
    }
});
