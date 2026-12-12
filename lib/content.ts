export const brand = {
  name: 'HBC Atelier',
  tagline: 'Création vestimentaire, Bénin.',
  whatsapp: '2290191757376', // à remplacer
};

export const panels = [
  { a: -1, b: 0.12, title: brand.name, text: brand.tagline, hero: true },
  { a: 0.14, b: 0.29, title: 'Des looks qui racontent', text: 'Chaque tenue mêle les tissus d’ici et des coupes d’aujourd’hui.' },
  { a: 0.32, b: 0.49, title: 'Le détail fait la pièce', text: 'Coupe, couture, motifs : tout est pensé pour que la tenue vous ressemble.' },
  { a: 0.52, b: 0.69, title: 'Un look après l’autre', text: 'Continuez à faire défiler : chaque création passe devant vous.' },
  { a: 0.72, b: 0.87, title: 'Le lookbook', text: 'Les looks de la collection, avec leurs titres et leurs informations.' },
  { a: 0.9, b: 2, title: 'Une pièce pensée pour vous', text: 'Découvrez les collections ou demandez une création sur mesure.', cta: true },
];

export type Piece = {
  slug: string; nom: string; description: string;
  matieres: string[]; images: string[]; disponibilite?: string;
};
export type Collection = { slug: string; nom: string; meta: string; intro: string; pieces: Piece[] };

export const collections: Collection[] = [
  {
    slug: 'collection-1', nom: 'Collection [nom]', meta: '[Saison ou thème]',
    intro: '[Présentation de la collection, son inspiration et son esprit.]',
    pieces: [
      { slug: 'piece-1', nom: 'Pièce [nom]', description: '[Description de la pièce.]', matieres: ['[Tissu]', '[Technique]'], images: [], disponibilite: 'Sur commande' },
      { slug: 'piece-2', nom: 'Pièce [nom]', description: '[Description de la pièce.]', matieres: ['[Tissu]'], images: [] },
    ],
  },
  {
    slug: 'collection-2', nom: 'Collection [nom]', meta: '[Saison ou thème]',
    intro: '[Présentation de la collection.]',
    pieces: [{ slug: 'piece-1', nom: 'Pièce [nom]', description: '[Description.]', matieres: [], images: [] }],
  },
  {
    slug: 'sur-mesure', nom: 'Sur mesure', meta: 'Pièces uniques réalisées à la demande',
    intro: 'Des créations conçues pour une personne et une occasion.',
    pieces: [],
  },
];

export const steps = [
  ['Croquis', 'L’idée prend forme sur le papier.'],
  ['Choix des tissus', 'Matières, couleurs et motifs sélectionnés pour la pièce.'],
  ['Coupe', 'Les patrons sont tracés et les tissus découpés.'],
  ['Assemblage', 'Les pièces sont cousues et ajustées aux mesures.'],
  ['Finitions', 'Broderies, ourlets et dernier essayage.'],
];

export const services = [
  ['Création sur mesure', 'Une tenue conçue selon vos mesures et vos envies. À partir de 25 000 FCFA. Délai : 2 à 3 semaines.'],
  ['Tenues de cérémonie', 'Mariage, baptême, fête : pour vous et vos proches. À partir de 40 000 FCFA. Délai : 3 à 4 semaines.'],
  ['Retouches et ajustements', 'Ourlets, rétrécissements, réparations. À partir de 2 000 FCFA. Délai : 2 à 5 jours.'],
  ['Collaborations', 'Défilés, shootings, partenariats avec des marques ou des créateurs. Sur devis.'],
];