window.products = [
    // ==================== PRODUCTIVITÉ ====================
    {
        id: 1,
        title: "Gestionnaire de Tâches Pro",
        short: "Organisez vos projets efficacement",
        category: "Productivité",
        price: 5000,
        rating: 4.8,
        img: "assets/taskManager.jpeg"
    },
    {
        id: 2,
        title: "Calendrier Intelligent",
        short: "Planifiez vos réunions sans effort",
        category: "Productivité",
        price: 3500,
        rating: 4.6,
        img: "assets/calendrier.png"
    },

    // ==================== GRAPHISME ====================
    {
        id: 4,
        title: "Éditeur de Photos",
        short: "Retouchez vos photos professionnellement",
        category: "Graphisme",
        price: 8000,
        rating: 4.9,
        img: "assets/Editeur_de_photo.jpeg"
    },
    {
        id: 5,
        title: "Créateur de Design",
        short: "Créez des designs époustouflants",
        category: "Graphisme",
        price: 10000,
        rating: 4.7,
        img: "assets/creation_de_design.jpeg"
    },

    // ==================== FINANCE ====================
    {
        id: 7,
        title: "Analyseur Financier",
        short: "Gérez votre budget intelligemment",
        category: "Finance",
        price: 6000,
        rating: 4.7,
        img: "assets/analyseur_financier.png"
    },
    {
        id: 8,
        title: "Investisseur Mobile",
        short: "Investissez en quelques clics",
        category: "Finance",
        price: 7500,
        rating: 4.6,
        img: "assets/investisseur_mobile.jpeg"
    },

    // ==================== RÉSEAUX SOCIAUX ====================
    {
        id: 10,
        title: "facebook",
        short: "Connectez-vous professionnellement",
        category: "Réseaux Sociaux",
        price: 0,
        rating: 4.8,
        img: "assets/facebook.jpeg"
    },
    {
        id: 11,
        title: "whatsapp",
        short: "Communiquez en toute sécurité",
        category: "Réseaux Sociaux",
        price: 2500,
        rating: 4.9,
        img: "assets/whatsapp.png"
    },

    // ==================== ÉDUCATION ====================
    {
        id: 13,
        title: "Professeur Particulier IA",
        short: "Apprenez avec une intelligence artificielle",
        category: "Éducation",
        price: 9000,
        rating: 4.8,
        img: "assets/professeur_AI.jpeg"
    },
    {
        id: 14,
        title: "Cours de Langues",
        short: "Maîtrisez une nouvelle langue",
        category: "Éducation",
        price: 12000,
        rating: 4.6,
        img: "assets/cours_de_langue.png"
    },

    // ==================== DIVERTISSEMENT ====================
    {
        id: 16,
        title: "Musicien Virtuel",
        short: "Créez de la musique facilement",
        category: "Divertissement",
        price: 11000,
        rating: 4.8,
        img: "assets/musique.jpeg"
    },
    {
        id: 17,
        title: "Jeux d'Aventure",
        short: "Vivez des aventures immersives",
        category: "Divertissement",
        price: 7000,
        rating: 4.7,
        img: "assets/jeu_aventure.jpeg"
    },

    // ==================== SANTÉ ====================
    {
        id: 19,
        title: "Entraîneur de Fitness",
        short: "Atteignez vos objectifs de forme",
        category: "Santé",
        price: 6500,
        rating: 4.8,
        img: "assets/fitness.jpeg"
    },
    {
        id: 20,
        title: "Suivi de Santé",
        short: "Surveillez votre bien-être",
        category: "Santé",
        price: 5000,
        rating: 4.7,
        img: "assets/suivi_sante.png"
    }
];

// ==================== INITIALISER DEPUIS LOCALSTORAGE ====================
// Au chargement de la page, vérifier s'il y a des produits sauvegardés
if (typeof window !== 'undefined') {
    const produitsStorage = localStorage.getItem("products");
    if (produitsStorage) {
        window.products = JSON.parse(produitsStorage);
    } else {
        // Sauvegarder les produits par défaut au premier chargement
        localStorage.setItem("products", JSON.stringify(window.products));
    }
}
