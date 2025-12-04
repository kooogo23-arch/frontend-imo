export interface Produit {
  _id: string;
  nom: string;
  description: string;
  prix: number;
  ville: string;
  categorie: string;
  fournisseurId: string;
  imageUrl: string;
  images: string[];
  videos: string[];
  vues: number;
  datePublication: Date;
  notes: number[];
  stock: number;
  statut: 'actif' | 'inactif';
}

export interface Fournisseur {
  _id: string;
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  logo?: string;
  photoProfile?: string;
  dateInscription: Date;
}

export interface Abonnement {
  _id: string;
  utilisateurId: string;
  typeAbonnement: 'basique' | 'premium';
  dateDebut: Date;
  dateFin: Date;
  statut: 'actif' | 'expire';
}

export interface Message {
  _id: string;
  expediteurId: string;
  destinataireId: string;
  contenu: string;
  dateEnvoi: Date;
  lu: boolean;
}

export interface Notification {
  _id: string;
  utilisateurId: string;
  type: 'nouveau_produit' | 'message' | 'reponse' | 'commande' | 'stock_bas' | 'prix_modifie';
  message: string;
  titre?: string;
  lien?: string;
  dateCreation: Date;
  lu: boolean;
  priorite?: 'basse' | 'normale' | 'haute';
}