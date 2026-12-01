// Données de secours utilisées tant que l'API ne répond pas.
export const fallbackProducts = [
  {
    id: 1,
    name: 'Polaroid Land Camera',
    category: 'tech',
    label: 'Tech rétro',
    price: 145,
    icon: '◉',
    description: 'Un appareil instantané iconique pour les images qui restent.',
  },
  {
    id: 2,
    name: 'Walkman WM-2',
    category: 'tech',
    label: 'Tech rétro',
    price: 89,
    icon: '▣',
    description: 'Le lecteur nomade qui a donné un visage au son des années 80.',
  },
  {
    id: 3,
    name: 'Vase Memphis 1984',
    category: 'design',
    label: 'Design',
    price: 120,
    icon: '◒',
    description: 'Une pièce graphique inspirée du mouvement Memphis.',
  },
  {
    id: 4,
    name: 'Figurine Astro Boy',
    category: 'pop',
    label: 'Pop culture',
    price: 75,
    icon: '✦',
    description: 'Une figurine culte pour les collectionneurs de science-fiction.',
  },
  {
    id: 5,
    name: 'Game Boy Pocket',
    category: 'tech',
    label: 'Tech rétro',
    price: 110,
    icon: '▤',
    description: 'La console compacte qui tient dans toutes les poches.',
  },
  {
    id: 6,
    name: 'Lampe Mushroom',
    category: 'design',
    label: 'Design',
    price: 64,
    icon: '◓',
    description: 'Une lampe douce aux lignes rondes pour un bureau singulier.',
  },
]

export const categories = [
  { value: 'all', label: 'Tout' },
  { value: 'tech', label: 'Tech rétro' },
  { value: 'pop', label: 'Pop culture' },
  { value: 'design', label: 'Design' },
]
