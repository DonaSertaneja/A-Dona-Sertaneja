/* ==========================================================================
   A Dona Sertaneja — Cardápio Oficial & Configurações da Loja
   Sabor Premium, Alma Brasileira & Toque Nordestino — Praia de Pitangui
   ========================================================================== */

window.STORE_CONFIG = {
  name: "A Dona Sertaneja",
  tagline: "Sabor Premium, Alma Brasileira & Toque Nordestino",
  shortSubtitle: "A melhor feijoada e baião da Praia de Pitangui",
  /* Padrão quando não há ?cardapio=... na URL nem Supabase configurado:
     "feijoada" | "baiao" | "ambos" */
  defaultMenuMode: "feijoada",
  locationLabel: "Praia de Pitangui",
  locationFull: "Praia de Pitangui — Extremoz, RN",
  pickupInfo: "Retirada na Praia de Pitangui (endereço exato confirmado no WhatsApp)",
  whatsappPrimary: "5584987176550",
  whatsappPrimaryDisplay: "(84) 98717-6550",
  whatsappSecondary: "5584994527534",
  whatsappSecondaryDisplay: "(84) 99452-7534",
  instagramHandle: "@adonasertaneja",
  instagramUrl: "https://instagram.com/adonasertaneja",
  deliveryFee: 5.0,
  freeDeliveryMin: null,
  operationNotice: "Pedidos limitados sob encomenda para Sábado e Domingo",
  scheduleDays: [
    { id: "sabado", label: "Sábado", note: "Encomenda de Sábado" },
    { id: "domingo", label: "Domingo", note: "Encomenda de Domingo" }
  ],
  scheduleSlots: [
    "11:00 – 11:45",
    "11:45 – 12:30",
    "12:30 – 13:15",
    "13:15 – 14:00",
    "Combinar no WhatsApp"
  ],
  paymentMethods: [
    { id: "pix", label: "Pix", desc: "Chave enviada no WhatsApp", icon: "pix" },
    { id: "cartao", label: "Cartão na Entrega", desc: "Crédito ou Débito", icon: "card" },
    { id: "dinheiro", label: "Dinheiro", desc: "Informe se precisa de troco", icon: "cash" }
  ]
};

/* Configuração visual e de textos para cada modo de fim de semana */
window.MENU_MODES = {
  feijoada: {
    id: "feijoada",
    label: "Feijoada",
    badge: "🍲 Fim de Semana de Feijoada",
    bannerTitle: "Fim de Semana de Feijoada",
    sectionTitle: "Cardápio de Feijoada",
    sectionSubtitle: "Porções completas + Porções Extras sob encomenda",
    searchPlaceholder: "Buscar feijoada, arroz, farofa, couve...",
    splashPills: ["🍲 Feijoada Completa", "🥗 Porções Extras", "📅 Sábado e Domingo"],
    quickTags: ["Feijoada Família", "Feijoada Casal", "Individual", "Farofa", "Couve", "Vinagrete"]
  },
  baiao: {
    id: "baiao",
    label: "Baião Fabuloso Sertão",
    badge: "🥘 Fim de Semana de Baião",
    bannerTitle: "Fim de Semana de Baião Fabuloso Sertão",
    sectionTitle: "Cardápio de Baião",
    sectionSubtitle: "Baião Fabuloso Sertão + Extras de Farofa D'água e Vinagrete",
    searchPlaceholder: "Buscar baião, farofa d'água, vinagrete...",
    splashPills: ["🥘 Baião Fabuloso Sertão", "🥣 Farofa D'água & Vinagrete", "📅 Sábado e Domingo"],
    quickTags: ["Baião Família", "Baião Casal", "Baião Individual", "Farofa D'água", "Vinagrete"]
  },
  ambos: {
    id: "ambos",
    label: "Cardápio Completo (Especial)",
    badge: "👑 Especial Feijoada & Baião",
    bannerTitle: "Especial Feijoada & Baião",
    sectionTitle: "Nosso Cardápio",
    sectionSubtitle: "Feijoada completa, Baião Fabuloso Sertão e Extras",
    searchPlaceholder: "Buscar feijoada, baião, extras...",
    splashPills: ["🍲 Feijoada Completa", "🥘 Baião Fabuloso Sertão", "📅 Sábado e Domingo"],
    quickTags: ["Feijoada Família", "Feijoada Casal", "Baião", "Farofa", "Couve", "Vinagrete"]
  }
};

window.CATEGORIES = [
  {
    id: "todos",
    name: "Todos",
    icon: "assets/images/logo-dona-sertaneja.jpg",
    subtitle: "Todo o cardápio do dia",
    menus: ["feijoada", "baiao", "ambos"]
  },
  {
    id: "feijoada",
    name: "Feijoada",
    icon: "assets/images/feijoada-individual-real.jpg",
    subtitle: "Combos completos",
    menus: ["feijoada", "ambos"]
  },
  {
    id: "baiao",
    name: "Baião",
    icon: "assets/images/baiao-individual.jpg",
    subtitle: "Fabuloso Sertão",
    menus: ["baiao", "ambos"]
  },
  {
    id: "extras",
    name: "Extras",
    icon: "assets/images/extra-farofa.jpg",
    subtitle: "Porções avulsas",
    menus: ["feijoada", "baiao", "ambos"]
  }
];

/* Porções Extras disponíveis como adicionais dentro dos combos principais */
window.EXTRA_ADDONS = [
  { id: "extra-feijoada-300", name: "Extra Feijoada 300 ml", price: 13.0, menus: ["feijoada", "ambos"] },
  { id: "extra-feijoada-500", name: "Extra Feijoada 500 ml", price: 18.0, menus: ["feijoada", "ambos"] },
  { id: "extra-arroz", name: "Porção Extra de Arroz", price: 5.0, menus: ["feijoada", "ambos"] },
  { id: "extra-farofa", name: "Porção Extra de Farofa", price: 4.0, menus: ["feijoada", "ambos"] },
  { id: "extra-farofa-dagua", name: "Porção Extra de Farofa D'água", price: 4.0, menus: ["baiao", "ambos"] },
  { id: "extra-couve", name: "Porção Extra de Couve", price: 4.0, menus: ["feijoada", "ambos"] },
  { id: "extra-vinagrete", name: "Porção Extra de Vinagrete", price: 4.0, menus: ["feijoada", "baiao", "ambos"] }
];

window.MENU_ITEMS = [
  /* ===================== FEIJOADA ===================== */
  {
    id: "feijoada-individual",
    category: "feijoada",
    menus: ["feijoada", "ambos"],
    name: "Feijoada Individual",
    shortName: "Feijoada Individual",
    portion: "300 ml • Serve 1 pessoa",
    price: 25.0,
    badge: "Mais Pedida",
    prepTime: "Sob encomenda • Sáb/Dom",
    rating: 4.9,
    reviewsCount: 148,
    featured: true,
    allowExtras: true,
    image: "assets/images/feijoada-individual-real.jpg",
    description:
      "Nossa feijoada artesanal encorpada com carnes nobres selecionadas e tempero sertanejo irresistível. Acompanhamento completo na medida certa para uma refeição inesquecível.",
    includes: [
      "300 ml de Feijoada",
      "200 g de Arroz branco soltinho",
      "Farofa temperada",
      "Couve refogada",
      "Vinagrete fresquinho",
      "Laranja fatiada"
    ],
    reviews: [
      { author: "Mariana S.", rating: 5, date: "Sábado passado", text: "Melhor feijoada de Pitangui! Bem servida, quentinha e os acompanhamentos impecáveis." },
      { author: "Carlos Eduardo", rating: 5, date: "Há 2 semanas", text: "Tempero maravilhoso, carnes macias e a farofa é sensacional." }
    ]
  },
  {
    id: "feijoada-casal",
    category: "feijoada",
    menus: ["feijoada", "ambos"],
    name: "Feijoada Casal",
    shortName: "Feijoada Casal",
    portion: "500 ml • Serve 2 pessoas",
    price: 35.0,
    badge: "Combo Casal",
    prepTime: "Sob encomenda • Sáb/Dom",
    rating: 4.9,
    reviewsCount: 112,
    featured: true,
    allowExtras: true,
    image: "assets/images/feijoada-casal-real.jpg",
    description:
      "Combo generoso pensado para compartilhar a dois: 500 ml da nossa feijoada premium acompanhada de 500 g de arroz fresquinho e todos os acompanhamentos tradicionais.",
    includes: [
      "500 ml de Feijoada",
      "500 g de Arroz branco soltinho",
      "Farofa temperada",
      "Couve refogada",
      "Vinagrete fresquinho",
      "Laranja fatiada"
    ],
    reviews: [
      { author: "Fernanda & João", rating: 5, date: "Domingo passado", text: "Serve muito bem duas pessoas! Arroz soltinho e feijoada caprichada nas carnes." },
      { author: "Rafael M.", rating: 5, date: "Há 2 semanas", text: "Entrega pontual na Praia de Pitangui e comida nota 10." }
    ]
  },
  {
    id: "feijoada-familia",
    category: "feijoada",
    menus: ["feijoada", "ambos"],
    name: "Feijoada Família",
    shortName: "Feijoada Família",
    portion: "1000 ml • Serve 3 a 4 pessoas",
    price: 55.0,
    badge: "Favorita Família",
    prepTime: "Sob encomenda • Sáb/Dom",
    rating: 5.0,
    reviewsCount: 196,
    featured: true,
    allowExtras: true,
    image: "assets/images/feijoada-familia-real.jpg",
    description:
      "O banquete completo de fim de semana! 1 litro de feijoada artesanal rica em carnes, 600 g de arroz e acompanhamentos fartos para reunir toda a família à mesa.",
    includes: [
      "1000 ml de Feijoada",
      "600 g de Arroz branco soltinho",
      "Farofa temperada (porção família)",
      "Couve refogada",
      "Vinagrete fresquinho",
      "Laranja fatiada"
    ],
    reviews: [
      { author: "Patrícia L.", rating: 5, date: "Domingo passado", text: "Pedimos todo domingo aqui em casa! Vem super bem embalado e serve 4 pessoas com folga." },
      { author: "Thiago N.", rating: 5, date: "Há 1 semana", text: "Qualidade premium mesmo, vale cada centavo." }
    ]
  },

  /* ===================== BAIÃO FABULOSO SERTÃO ===================== */
  {
    id: "baiao-individual",
    category: "baiao",
    menus: ["baiao", "ambos"],
    name: "Baião Fabuloso Sertão — Individual",
    shortName: "Baião Individual",
    portion: "300 g • Serve 1 pessoa",
    price: 15.0,
    badge: "Toque Nordestino",
    prepTime: "Sob encomenda • Sáb/Dom",
    rating: 4.9,
    reviewsCount: 84,
    featured: true,
    allowExtras: true,
    image: "assets/images/baiao-individual.jpg",
    description:
      "O autêntico Baião Fabuloso Sertão: cremoso, bem temperado e cheio de sabor nordestino, acompanhado da tradicional Farofa D'água feita na hora.",
    includes: [
      "300 g de Baião Fabuloso Sertão",
      "Farofa D'água tradicional"
    ],
    reviews: [
      { author: "Lucas V.", rating: 5, date: "Sábado passado", text: "Baião cremoso de verdade e a farofa d'água combina demais!" }
    ]
  },
  {
    id: "baiao-casal",
    category: "baiao",
    menus: ["baiao", "ambos"],
    name: "Baião Fabuloso Sertão — Casal",
    shortName: "Baião Casal",
    portion: "500 g • Serve 2 pessoas",
    price: 20.0,
    badge: "Para Dividir",
    prepTime: "Sob encomenda • Sáb/Dom",
    rating: 4.9,
    reviewsCount: 69,
    featured: true,
    allowExtras: true,
    image: "assets/images/baiao-casal.jpg",
    description:
      "500 g do nosso Baião Fabuloso Sertão com tempero regional marcante, servido bem quentinho com Farofa D'água tradicional — perfeito para duas pessoas.",
    includes: [
      "500 g de Baião Fabuloso Sertão",
      "Farofa D'água tradicional"
    ],
    reviews: [
      { author: "Aline R.", rating: 5, date: "Há 1 semana", text: "Porção excelente, preço justo e sabor de comida feita com carinho." }
    ]
  },
  {
    id: "baiao-familia",
    category: "baiao",
    menus: ["baiao", "ambos"],
    name: "Baião Fabuloso Sertão — Família",
    shortName: "Baião Família",
    portion: "1 kg • Serve 3 a 4 pessoas",
    price: 38.0,
    badge: "Farto • 1 kg",
    prepTime: "Sob encomenda • Sáb/Dom",
    rating: 5.0,
    reviewsCount: 91,
    featured: true,
    allowExtras: true,
    image: "assets/images/baiao-familia.jpg",
    description:
      "1 kg inteiro do nosso Baião Fabuloso Sertão com porção generosa de Farofa D'água. Ideal para o almoço em família no fim de semana.",
    includes: [
      "1 kg de Baião Fabuloso Sertão",
      "Farofa D'água tradicional (porção família)"
    ],
    reviews: [
      { author: "Dona Cláudia", rating: 5, date: "Domingo passado", text: "Todo mundo aqui em casa amou! 1 kg muito bem servido." }
    ]
  },

  /* ===================== PORÇÕES EXTRAS ===================== */
  {
    id: "extra-feijoada-300",
    category: "extras",
    menus: ["feijoada", "ambos"],
    name: "Porção Extra de Feijoada 300 ml",
    shortName: "Extra Feijoada 300 ml",
    portion: "300 ml • Somente feijoada",
    price: 13.0,
    badge: "Extra",
    prepTime: "Adicional",
    rating: 4.9,
    reviewsCount: 54,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-feijoada.jpg",
    description:
      "Quer reforçar o caldo e as carnes? Pote avulso de 300 ml da nossa feijoada artesanal quentinha.",
    includes: ["300 ml de Feijoada artesanal"]
  },
  {
    id: "extra-feijoada-500",
    category: "extras",
    menus: ["feijoada", "ambos"],
    name: "Porção Extra de Feijoada 500 ml",
    shortName: "Extra Feijoada 500 ml",
    portion: "500 ml • Somente feijoada",
    price: 18.0,
    badge: "Extra",
    prepTime: "Adicional",
    rating: 5.0,
    reviewsCount: 47,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-feijoada.jpg",
    description:
      "Pote avulso de 500 ml da feijoada premium A Dona Sertaneja — ideal para complementar o almoço da família.",
    includes: ["500 ml de Feijoada artesanal"]
  },
  {
    id: "extra-arroz",
    category: "extras",
    menus: ["feijoada", "ambos"],
    name: "Porção Extra de Arroz",
    shortName: "Extra de Arroz",
    portion: "Porção avulsa",
    price: 5.0,
    badge: "Acompanhamento",
    prepTime: "Adicional",
    rating: 4.8,
    reviewsCount: 38,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-arroz.jpg",
    description:
      "Arroz branco bem soltinho e fresquinho, preparado no dia para acompanhar sua feijoada.",
    includes: ["Porção extra de Arroz branco"]
  },
  {
    id: "extra-farofa",
    category: "extras",
    menus: ["feijoada", "ambos"],
    name: "Porção Extra de Farofa",
    shortName: "Extra de Farofa",
    portion: "Porção avulsa",
    price: 4.0,
    badge: "Acompanhamento",
    prepTime: "Adicional",
    rating: 4.9,
    reviewsCount: 62,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-farofa.jpg",
    description:
      "Farofa dourada, crocante e super temperada — um dos itens mais pedidos como reforço!",
    includes: ["Porção extra de Farofa temperada"]
  },
  {
    id: "extra-farofa-dagua",
    category: "extras",
    menus: ["baiao", "ambos"],
    name: "Porção Extra de Farofa D'água",
    shortName: "Extra Farofa D'água",
    portion: "Porção avulsa",
    price: 4.0,
    badge: "Acompanhamento",
    prepTime: "Adicional",
    rating: 4.9,
    reviewsCount: 51,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-farofa.jpg",
    description:
      "A autêntica Farofa D'água nordestina fresquinha e bem temperada — acompanhamento perfeito para o Baião Fabuloso Sertão.",
    includes: ["Porção extra de Farofa D'água"]
  },
  {
    id: "extra-couve",
    category: "extras",
    menus: ["feijoada", "ambos"],
    name: "Porção Extra de Couve",
    shortName: "Extra de Couve",
    portion: "Porção avulsa",
    price: 4.0,
    badge: "Acompanhamento",
    prepTime: "Adicional",
    rating: 4.9,
    reviewsCount: 41,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-couve.jpg",
    description:
      "Couve manteiga cortada bem fininha e refogada no alho no ponto certo.",
    includes: ["Porção extra de Couve refogada"]
  },
  {
    id: "extra-vinagrete",
    category: "extras",
    menus: ["feijoada", "baiao", "ambos"],
    name: "Porção Extra de Vinagrete",
    shortName: "Extra de Vinagrete",
    portion: "Porção avulsa",
    price: 4.0,
    badge: "Acompanhamento",
    prepTime: "Adicional",
    rating: 4.8,
    reviewsCount: 35,
    featured: false,
    allowExtras: false,
    image: "assets/images/extra-vinagrete.jpg",
    description:
      "Vinagrete fresquinho e bem temperado para trazer leveza e frescor à sua refeição.",
    includes: ["Porção extra de Vinagrete"]
  }
];

window.QUICK_SEARCH_TAGS = window.MENU_MODES.feijoada.quickTags;
