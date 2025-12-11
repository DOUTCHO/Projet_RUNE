// ==================== INITIALISATION PRODUITS ====================
function chargerProduits() {
    // Charger depuis localStorage en priorité
    const produitsStorage = localStorage.getItem("products");
    if (produitsStorage) {
        window.products = JSON.parse(produitsStorage);
    }
    // Sinon garder les produits par défaut de data/products.js
}

// ==================== SYSTÈME PANIER ====================
function obtenirPanier() {
    return JSON.parse(localStorage.getItem("panier") || "[]");
}

function sauvegarderPanier(panier) {
    localStorage.setItem("panier", JSON.stringify(panier));
    mettreAJourCompteurPanier();
}

function mettreAJourCompteurPanier() {
    const compteur = document.getElementById("cartCount");
    if (!compteur) return;
    
    const panier = obtenirPanier();
    const nombre = panier.reduce((total, article) => total + (article.qty || 0), 0);
    compteur.innerText = nombre;
}

function ajouterAuPanier(id) {
    const panier = obtenirPanier();
    const article = panier.find(p => p.id === id);
    
    if (article) {
        article.qty = (article.qty || 0) + 1;
    } else {
        panier.push({ id: id, qty: 1 });
    }
    
    sauvegarderPanier(panier);
    alert("Produit ajouté au panier !");
}

// ==================== PAGE ACCUEIL ====================
function afficherProduits() {
    const conteneur = document.getElementById("productsContainer");
    if (!conteneur) return;

    let liste = [...(window.products || [])];

    // Recherche
    const champRecherche = document.getElementById("searchInput");
    const recherche = champRecherche ? champRecherche.value.toLowerCase() : "";
    if (recherche) {
        liste = liste.filter(p => 
            (p.title || "").toLowerCase().includes(recherche) ||
            (p.short || "").toLowerCase().includes(recherche)
        );
    }

    // Tri
    const filtreTri = document.getElementById("sortFilter");
    const tri = filtreTri ? filtreTri.value : "";
    if (tri === "prix-asc") {
        liste.sort((a, b) => a.price - b.price);
    }
    if (tri === "prix-desc") {
        liste.sort((a, b) => b.price - a.price);
    }
    if (tri === "note") {
        liste.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    if (liste.length === 0) {
        conteneur.innerHTML = "<p style='text-align: center; grid-column: 1/-1; padding: 40px; color: #666;'>Aucun produit trouvé.</p>";
        return;
    }

    conteneur.innerHTML = liste.map(p => `
        <div class="card">
            <img src="${p.img || 'images/placeholder.png'}" alt="${p.title}">
            <h3>${p.title}</h3>
            <p>${p.short || ''}</p>
            <p class="price">${p.price} FCFA</p>
            <p>⭐ ${p.rating || '—'}</p>
            <button class="btn" onclick="ajouterAuPanier(${p.id})">Ajouter au panier</button>
            <a href="product.html?id=${p.id}" class="btn btn-secondary">Voir détails</a>
        </div>
    `).join("");
}

// ==================== PAGE PRODUIT ====================
function afficherDetailProduit() {
    const conteneur = document.getElementById("productDetail");
    if (!conteneur) return;

    const parametres = new URLSearchParams(location.search);
    const id = parseInt(parametres.get("id"));

    const produit = (window.products || []).find(x => x.id === id);
    if (!produit) {
        conteneur.innerHTML = "<h2 style='text-align: center; padding: 40px; color: #666;'>Produit introuvable.</h2>";
        return;
    }

    conteneur.innerHTML = `
        <div class="product-detail-container">
            <div class="product-image">
                <img src="${produit.img || 'images/placeholder.png'}" alt="${produit.title}">
            </div>
            <div class="product-info">
                <h1>${produit.title}</h1>
                <p class="product-category">Catégorie: <strong>${produit.category || 'Non spécifié'}</strong></p>
                <p class="product-rating">⭐ ${produit.rating || '—'}/5</p>
                <p class="product-description">${produit.short || ''}</p>
                <p class="product-price">${produit.price} FCFA</p>
                <button class="btn btn-primary btn-large" onclick="ajouterAuPanier(${produit.id})">Ajouter au panier</button>
                <a href="index.html" class="btn btn-secondary btn-large" style="text-align: center; display: block;">← Retour à l'accueil</a>
            </div>
        </div>
    `;
}

// ==================== PAGE PANIER ====================
function afficherPanier() {
    const conteneur = document.getElementById("cartItems");
    if (!conteneur) return;

    const panier = obtenirPanier();
    let total = 0;

    if (panier.length === 0) {
        conteneur.innerHTML = "<p style='text-align: center; padding: 40px;'>Votre panier est vide.</p>";
        mettreAJourResumePanier(0);
        return;
    }

    conteneur.innerHTML = panier.map(article => {
        const produit = (window.products || []).find(x => x.id === article.id);
        if (!produit) return "";

        const sousTotal = produit.price * article.qty;
        total += sousTotal;

        return `
            <div class="cart-item-card">
                <img src="${produit.img || 'images/placeholder.png'}" alt="${produit.title}" class="cart-item-img">
                <div class="cart-item-info">
                    <h3>${produit.title}</h3>
                    <p class="cart-item-price">${produit.price} FCFA</p>
                    <p>Sous-total: <strong>${sousTotal.toLocaleString()} FCFA</strong></p>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-button" onclick="mettreAJourQte(${produit.id}, -1)">−</button>
                    <div class="qty-display">${article.qty}</div>
                    <button class="qty-button" onclick="mettreAJourQte(${produit.id}, 1)">+</button>
                    <button class="cart-item-remove" onclick="supprimerDuPanier(${produit.id})">Supprimer</button>
                </div>
            </div>
        `;
    }).join("");

    mettreAJourResumePanier(total);
}

function mettreAJourQte(id, changement) {
    let panier = obtenirPanier();
    const article = panier.find(p => p.id === id);
    
    if (article) {
        article.qty += changement;
        if (article.qty <= 0) {
            panier = panier.filter(p => p.id !== id);
        }
        sauvegarderPanier(panier);
        afficherPanier();
    }
}

function mettreAJourResumePanier(total) {
    const sousTotal = total;
    const tva = Math.round(sousTotal * 0.18); // 18% de TVA
    const totalFinal = sousTotal + tva;

    const elSousTotal = document.getElementById("subtotal");
    const elTva = document.getElementById("tax");
    const elTotal = document.getElementById("cartTotal");

    if (elSousTotal) elSousTotal.innerText = sousTotal.toLocaleString() + " FCFA";
    if (elTva) elTva.innerText = tva.toLocaleString() + " FCFA";
    if (elTotal) elTotal.innerText = totalFinal.toLocaleString() + " FCFA";
}

function supprimerDuPanier(id) {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet article ?")) {
        let panier = obtenirPanier();
        panier = panier.filter(article => article.id !== id);
        sauvegarderPanier(panier);
        afficherPanier();
    }
}

// ==================== UTILITAIRE : ENREGISTRER CLIENT DE COMMANDE ====================
function enregistrerClientDepuisCommande(commande) {
    if (!commande) return;
    const email = (commande.email || "").toLowerCase().trim();
    if (!email) return; // on n'enregistre que si email présent

    const cle = "adminUtilisateurs";
    const utilisateurs = JSON.parse(localStorage.getItem(cle) || "[]");

    let utilisateur = utilisateurs.find(u => (u.email || "").toLowerCase().trim() === email);

    if (!utilisateur) {
        utilisateur = {
            id: Math.floor(Math.random() * 1000000),
            nom: commande.client || "Client",
            email: email,
            adresse: commande.adresse || commande.address || "—",
            telephone: commande.telephone || "—",
            commandes: 1,
            date: commande.date || new Date().toLocaleDateString("fr-FR")
        };
        utilisateurs.push(utilisateur);
    } else {
        utilisateur.commandes = (utilisateur.commandes || 0) + 1;
        // mettre à jour les infos si fournies (garder anciennes sinon)
        if (commande.client) utilisateur.nom = commande.client;
        if (commande.adresse) utilisateur.adresse = commande.adresse;
        if (commande.telephone) utilisateur.telephone = commande.telephone;
    }

    localStorage.setItem(cle, JSON.stringify(utilisateurs));
}

// ==================== PAGE PAIEMENT ====================
function initialiserHandlersPaiement() {
    const btnPaiement = document.getElementById("checkoutBtn");
    const btnAnnuler = document.getElementById("cancelPayment");
    const btnConfirmer = document.getElementById("confirmPayment");
    const modal = document.getElementById("checkoutModal");
    const btnFermer = document.querySelector(".modal-close");

    if (!modal) return;

    // Ouvrir le modal
    if (btnPaiement) {
        btnPaiement.addEventListener("click", () => {
            const panier = obtenirPanier();
            if (panier.length === 0) {
                alert("❌ Votre panier est vide !");
                return;
            }
            modal.classList.remove("hidden");
        });
    }

    // Fermer le modal
    if (btnAnnuler) {
        btnAnnuler.addEventListener("click", () => {
            modal.classList.add("hidden");
        });
    }

    if (btnFermer) {
        btnFermer.addEventListener("click", () => {
            modal.classList.add("hidden");
        });
    }

    // Fermer en cliquant en dehors du modal
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.add("hidden");
        }
    });

    // Confirmer le paiement
    if (btnConfirmer) {
        btnConfirmer.addEventListener("click", () => {
            const nom = document.getElementById("name")?.value.trim();
            const email = document.getElementById("email")?.value.trim();
            const adresse = document.getElementById("address")?.value.trim();
            const methode = document.getElementById("paymentMethod")?.value;

            if (!nom || !email || !adresse || !methode) {
                alert("❌ Veuillez remplir tous les champs.");
                return;
            }

            // Validation email
            const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!regexEmail.test(email)) {
                alert("❌ Veuillez entrer une adresse email valide.");
                return;
            }

            // Calculer le total
            const panier = obtenirPanier();
            const sousTotal = panier.reduce((total, article) => {
                const produit = (window.products || []).find(x => x.id === article.id);
                return produit ? total + (produit.price * article.qty) : total;
            }, 0);
            const tva = Math.round(sousTotal * 0.18);
            const totalFinal = sousTotal + tva;

            const confirmation = `
Récapitulatif de votre commande:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Nom: ${nom}
Email: ${email}
Adresse: ${adresse}
Méthode de paiement: ${methode}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sous-total: ${sousTotal.toLocaleString()} FCFA
TVA (18%): ${tva.toLocaleString()} FCFA
Montant total: ${totalFinal.toLocaleString()} FCFA

Confirmez-vous cette commande ?
            `;

            if (confirm(confirmation)) {
                // Sauvegarder la commande dans adminCommandes
                const commande = {
                    id: Math.floor(Math.random() * 1000000),
                    client: nom,
                    email: email,
                    adresse: adresse,
                    methode: methode,
                    montant: totalFinal,
                    panier: panier,
                    statut: "pending",
                    date: new Date().toLocaleDateString("fr-FR")
                };

                let commandes = JSON.parse(localStorage.getItem("adminCommandes") || "[]");
                commandes.push(commande);
                localStorage.setItem("adminCommandes", JSON.stringify(commandes));

                // <-- NOUVEAU : enregistrer le client dans adminUtilisateurs -->
                enregistrerClientDepuisCommande(commande);

                alert("Paiement confirmé !\n\nNuméro de commande: #" + commande.id + "\n\nVous recevrez un email de confirmation à " + email);
                
                // Vider le panier
                localStorage.removeItem("panier");
                mettreAJourCompteurPanier();
                
                // Nettoyer le formulaire
                document.getElementById("name").value = "";
                document.getElementById("email").value = "";
                document.getElementById("address").value = "";
                document.getElementById("paymentMethod").value = "";
                
                // Fermer le modal et rediriger
                modal.classList.add("hidden");
                setTimeout(() => {
                    location.href = "index.html";
                }, 2000);
            }
        });
    }
}

// ==================== EN-TÊTE ====================
function initialiserEnTete() {
    const liens = document.querySelectorAll('.main-nav .nav-link');
    const urlCourante = location.pathname.split('/').pop() || 'index.html';
    
    liens.forEach(lien => {
        const href = lien.getAttribute('href') || '';
        const estActif = href === urlCourante || (urlCourante === '' && href === 'index.html');
        lien.classList.toggle('active', estActif);
    });

    mettreAJourCompteurPanier();
}

// ==================== RECHERCHE EN TEMPS RÉEL ====================
function initialiserRecherche() {
    const champRecherche = document.getElementById("searchInput");
    if (champRecherche) {
        champRecherche.addEventListener("input", afficherProduits);
    }

    const filtreCategorie = document.getElementById("categoryFilter");
    if (filtreCategorie) {
        filtreCategorie.addEventListener("change", afficherProduits);
    }

    const filtreTri = document.getElementById("sortFilter");
    if (filtreTri) {
        filtreTri.addEventListener("change", afficherProduits);
    }
}

// ==================== INITIALISATION ====================
document.addEventListener("DOMContentLoaded", () => {
    // Important : charger les produits d'abord
    chargerProduits();
    
    initialiserEnTete();
    afficherProduits();
    afficherDetailProduit();
    afficherPanier();
    initialiserHandlersPaiement();
    initialiserRecherche();
});
