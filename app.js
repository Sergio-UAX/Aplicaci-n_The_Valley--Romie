const STORAGE_KEY = "roomie_mvp_state_v2";

const UNIVERSITIES = [
  { id: "complutense", group: "Universidades Públicas", name: "UCM · Ciudad Universitaria", short: "UCM", coords: [40.4493, -3.7272] },
  { id: "ucm_somosaguas", group: "Universidades Públicas", name: "UCM · Campus Somosaguas", short: "UCM Som.", coords: [40.4328, -3.7905] },
  { id: "politecnica", group: "Universidades Públicas", name: "UPM · Ciudad Universitaria", short: "UPM", coords: [40.4530, -3.7263] },
  { id: "upm_castellana", group: "Universidades Públicas", name: "UPM · Industriales / Castellana", short: "UPM Ind.", coords: [40.4397, -3.6897] },
  { id: "upm_sur", group: "Universidades Públicas", name: "UPM · Campus Sur (Vallecas)", short: "UPM Sur", coords: [40.3895, -3.6285] },
  { id: "autonoma", group: "Universidades Públicas", name: "UAM · Cantoblanco", short: "UAM", coords: [40.5453, -3.6938] },
  { id: "carlosiii", group: "Universidades Públicas", name: "UC3M · Campus Getafe", short: "UC3M", coords: [40.3168, -3.7265] },
  { id: "uc3m_leganes", group: "Universidades Públicas", name: "UC3M · Campus Leganés", short: "UC3M Leg.", coords: [40.3324, -3.7654] },
  { id: "uc3m_toledo", group: "Universidades Públicas", name: "UC3M · Puerta de Toledo", short: "UC3M Mad.", coords: [40.4066, -3.7115] },
  { id: "urjc_vicalvaro", group: "Universidades Públicas", name: "URJC · Campus Vicálvaro", short: "URJC Vic.", coords: [40.4055, -3.6095] },
  { id: "urjc_mostoles", group: "Universidades Públicas", name: "URJC · Campus Móstoles", short: "URJC Mós.", coords: [40.3358, -3.8763] },
  { id: "uah", group: "Universidades Públicas", name: "UAH · Alcalá de Henares", short: "UAH", coords: [40.4820, -3.3645] },
  { id: "comillas", group: "Privadas y Escuelas", name: "Comillas · ICAI / ICADE", short: "Comillas", coords: [40.4300, -3.7114] },
  { id: "thevalley", group: "Privadas y Escuelas", name: "The Valley · Hub Madrid", short: "The Valley", coords: [40.4485, -3.6928] },
  { id: "ceu", group: "Privadas y Escuelas", name: "CEU San Pablo · Moncloa", short: "CEU", coords: [40.4426, -3.7168] },
  { id: "ie", group: "Privadas y Escuelas", name: "IE University · IE Tower", short: "IE Tower", coords: [40.4777, -3.6873] },
  { id: "cunef", group: "Privadas y Escuelas", name: "CUNEF Universidad", short: "CUNEF", coords: [40.4605, -3.7250] },
  { id: "nebrija", group: "Privadas y Escuelas", name: "Universidad Nebrija · Princesa", short: "Nebrija", coords: [40.4295, -3.7145] }
];

const REFERENCE_PRESETS = {
  sol: { group: "Madrid Centro y Nodos", label: "Madrid Centro · Sol", short: "Sol", latlng: [40.4169, -3.7035] },
  atocha: { group: "Madrid Centro y Nodos", label: "Estación Atocha", short: "Atocha", latlng: [40.4065, -3.6914] },
  nuevos: { group: "Madrid Centro y Nodos", label: "Nuevos Ministerios", short: "N. Min.", latlng: [40.4465, -3.6922] },
  moncloa: { group: "Madrid Centro y Nodos", label: "Intercambiador Moncloa", short: "Moncloa", latlng: [40.4345, -3.7192] },
  chamartin: { group: "Madrid Centro y Nodos", label: "Estación Chamartín", short: "Chamartín", latlng: [40.4721, -3.6824] },
  avenida_america: { group: "Madrid Centro y Nodos", label: "Avenida de América", short: "Av. América", latlng: [40.4383, -3.6766] },
  plaza_eliptica: { group: "Madrid Centro y Nodos", label: "Plaza Elíptica", short: "Pza. Elíptica", latlng: [40.3849, -3.7185] },
  vallecas: { group: "Barrios de Madrid", label: "Vallecas (Puente / Villa)", short: "Vallecas", latlng: [40.3821, -3.6248] },
  aravaca: { group: "Barrios de Madrid", label: "Aravaca / Moncloa Oeste", short: "Aravaca", latlng: [40.4567, -3.7845] },
  vicalvaro: { group: "Barrios de Madrid", label: "Vicálvaro", short: "Vicálvaro", latlng: [40.4044, -3.6087] },
  carabanchel: { group: "Barrios de Madrid", label: "Carabanchel", short: "Carabanchel", latlng: [40.3867, -3.7445] },
  hortaleza: { group: "Barrios de Madrid", label: "Hortaleza / Sanchinarro", short: "Hortaleza", latlng: [40.4748, -3.6499] },
  rivas: { group: "Municipios Comunidad de Madrid", label: "Rivas-Vaciamadrid", short: "Rivas", latlng: [40.3522, -3.5356] },
  leganes: { group: "Municipios Comunidad de Madrid", label: "Leganés", short: "Leganés", latlng: [40.3272, -3.7635] },
  getafe: { group: "Municipios Comunidad de Madrid", label: "Getafe Central", short: "Getafe", latlng: [40.3095, -3.7327] },
  alcala: { group: "Municipios Comunidad de Madrid", label: "Alcalá de Henares", short: "Alcalá", latlng: [40.4819, -3.3642] },
  alcorcon: { group: "Municipios Comunidad de Madrid", label: "Alcorcón", short: "Alcorcón", latlng: [40.3458, -3.8249] },
  mostoles: { group: "Municipios Comunidad de Madrid", label: "Móstoles", short: "Móstoles", latlng: [40.3223, -3.8650] },
  alcobendas: { group: "Municipios Comunidad de Madrid", label: "Alcobendas / S. S. de los Reyes", short: "Alcobendas", latlng: [40.5475, -3.6419] },
  las_rozas: { group: "Municipios Comunidad de Madrid", label: "Las Rozas / Majadahonda", short: "Las Rozas", latlng: [40.4929, -3.8737] },
  torrejon: { group: "Municipios Comunidad de Madrid", label: "Torrejón de Ardoz", short: "Torrejón", latlng: [40.4554, -3.4697] },
  fuenlabrada: { group: "Municipios Comunidad de Madrid", label: "Fuenlabrada", short: "Fuenlabrada", latlng: [40.2842, -3.7942] }
};

const ZONE_COORDS = {
  moncloa: [40.4342, -3.7192],
  chamberi: [40.4395, -3.7025],
  centro: [40.4258, -3.7052],
  latina: [40.4136, -3.7262],
  retiro: [40.4068, -3.6745],
  getafe: [40.3082, -3.7327],
  alcobendas: [40.5415, -3.6420],
  alcala: [40.4832, -3.3685]
};

const ZONE_LABELS = {
  moncloa: "Moncloa · Argüelles",
  chamberi: "Chamberí · Ríos Rosas",
  centro: "Centro · Malasaña",
  latina: "Latina · Puerta del Ángel",
  retiro: "Retiro · Pacífico",
  getafe: "Getafe · Centro",
  alcobendas: "Alcobendas · UAM",
  alcala: "Alcalá de Henares · UAH"
};

const INITIAL_LISTINGS = [
  {
    id: 1,
    title: "Habitación luminosa en Moncloa",
    zone: "moncloa",
    district: "Argüelles · Madrid",
    price: 480,
    housingType: "shared",
    roommates: 3,
    verified: true,
    public: true,
    pro: true,
    bills: true,
    video: true,
    inviteCode: "",
    description: "Piso recién reformado a 4 minutos del metro Argüelles. Habitación exterior con escritorio amplio, luz natural toda la tarde y ambiente tranquilo para estudiar entre semana.",
    specs: { size: "14 m²", bed: "Cama 135 cm", floor: "4ª planta ext.", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "5 meses (curso)", contract: "Contrato registrado", rules: "No fumar · Visitas moderadas" },
    amenities: ["Wi-Fi 1 Gb", "Escritorio estudio", "Lavavajillas", "Calefacción central", "Balcón"],
    profile: { schedule: "early", cleanliness: "high", vibe: "balanced", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4316, -3.7165],
    host: { name: "Lucía Cano", initials: "LC", online: true, status: "En línea ahora", activity: "Última actividad: hace 2 min · 12 reseñas", response: "8 min", rating: "4.9" },
    reviews: [
      { name: "Inés R.", stay: "Curso 2025-26", text: "Piso muy cuidado, contrato claro desde el primer día y Lucía responde al momento.", rating: "5.0" },
      { name: "Carlos M.", stay: "Erasmus otoño", text: "Súper cerca de Ciudad Universitaria y convivencia muy respetuosa.", rating: "4.8" }
    ],
    mates: [
      { initials: "LP", name: "Lola", info: "Derecho · UCM", age: 21, bio: "Estudiante de 4º de Derecho. Le gusta correr por el Parque del Oeste y mantener la cocina recogida.", tags: ["Madrugadora", "Orden alto", "Inglés / Español", "No fumadora"] },
      { initials: "DK", name: "Dani", info: "Medicina · UCM", age: 22, bio: "Preparando exámenes entre semana, los viernes solemos cenar juntos en el salón.", tags: ["Tranquilo", "Cocina en casa", "Verificado"] }
    ]
  },
  {
    id: 2,
    title: "Piso moderno junto al metro",
    zone: "chamberi",
    district: "Ríos Rosas · Madrid",
    price: 520,
    housingType: "shared",
    roommates: 2,
    verified: true,
    public: true,
    pro: false,
    bills: false,
    video: false,
    inviteCode: "",
    description: "Piso amplio en Chamberí con salón luminoso y dos baños completos. Ideal para quienes buscan cercanía a Castellana, IE o Ciudad Universitaria sin agobios.",
    specs: { size: "12 m²", bed: "Cama 105 cm", floor: "3ª planta", available: "1 de septiembre" },
    conditions: { deposit: "1 mes de fianza", minStay: "6 meses", contract: "Contrato directo sin agencia", rules: "Gastos ~45 €/mes" },
    amenities: ["Wi-Fi fibra", "2 baños", "Aire acondicionado", "Portero físico"],
    profile: { schedule: "balanced", cleanliness: "medium", vibe: "social", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4421, -3.7014],
    host: { name: "Marco Ruiz", initials: "MR", online: true, status: "Activo hoy", activity: "Última actividad: hace 18 min · Responde el 98%", response: "20 min", rating: "4.8" },
    reviews: [
      { name: "Nora G.", stay: "Máster 2025", text: "Buen ambiente y muy buena conexión en metro a la universidad.", rating: "4.8" }
    ],
    mates: [
      { initials: "MR", name: "Marco", info: "Arquitectura · UPM", age: 23, bio: "Estudiante de último año. Le encanta el diseño, el café de especialidad y hacer planes de finde.", tags: ["Sociable", "Orden medio", "Cocina", "Verificado"] }
    ]
  },
  {
    id: 3,
    title: "Habitación con balcón en Malasaña",
    zone: "centro",
    district: "Malasaña · Madrid",
    price: 430,
    housingType: "shared",
    roommates: 4,
    verified: true,
    public: true,
    pro: true,
    sponsored: true,
    bills: true,
    video: true,
    inviteCode: "",
    description: "Habitación con pequeño balcón a calle peatonal tranquila. Piso con terraza interior compartida, limpieza quincenal incluida y compañeros internacionales.",
    specs: { size: "13 m²", bed: "Cama 135 cm", floor: "2ª planta ext.", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "4 meses", contract: "Sin comisión de agencia", rules: "Limpieza zonas comunes incluida" },
    amenities: ["Gastos incluidos", "Limpieza quincenal", "Terraza", "Cerradura propia", "Wi-Fi 1 Gb"],
    profile: { schedule: "balanced", cleanliness: "high", vibe: "balanced", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4265, -3.7048],
    host: { name: "Sofía Méndez", initials: "SM", online: true, status: "En línea ahora", activity: "Host Pro verificada · Responde en minutos", response: "5 min", rating: "5.0" },
    reviews: [
      { name: "Lucía F.", stay: "Curso completo", text: "La casa transmite mucha calma y la terraza es un lujo en primavera.", rating: "5.0" },
      { name: "Pablo D.", stay: "Semestre", text: "Compañeros muy respetuosos y gastos 100% claros desde el principio.", rating: "4.9" }
    ],
    mates: [
      { initials: "SM", name: "Sofía", info: "Marketing · The Valley", age: 23, bio: "Cursando programa digital, muy organizada con los turnos de limpieza.", tags: ["Equilibrada", "Orden alto", "Inglés B2", "Verificada"] },
      { initials: "PA", name: "Pablo", info: "Cine · TAI", age: 22, bio: "Tranquilo entre semana, suele estudiar en biblioteca y cocinar los domingos.", tags: ["Creativo", "Sin mascotas", "Tranquilo"] }
    ]
  },
  {
    id: 4,
    title: "Dúplex privado acogedor y tranquilo",
    zone: "latina",
    district: "Puerta del Ángel · Madrid",
    price: 390,
    housingType: "shared",
    roommates: 2,
    verified: true,
    public: false,
    pro: false,
    bills: false,
    video: true,
    inviteCode: "VALLEY24",
    description: "Piso privado de comunidad universitaria junto a Madrid Río. Buscamos a una tercera persona que valore el silencio de estudio. Código demo: VALLEY24.",
    specs: { size: "15 m²", bed: "Cama doble", floor: "Bajo dúplex", available: "Inmediata" },
    conditions: { deposit: "390 € fianza", minStay: "6 meses", contract: "Subarriendo autorizado", rules: "Solo estudiantes verificados" },
    amenities: ["Patio privado", "Bicis guardadas", "Escritorio doble", "Calefacción gas"],
    profile: { schedule: "early", cleanliness: "high", vibe: "quiet", pets: "no" },
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4131, -3.7267],
    host: { name: "Clara Soto", initials: "CS", online: false, status: "Activa ayer", activity: "Última actividad: hace 14 h · Cuenta verificada", response: "1 h", rating: "4.7" },
    reviews: [
      { name: "Marta V.", stay: "2025", text: "Entorno tranquilo, a 10 min andando del centro y muy buena comunicación.", rating: "4.7" }
    ],
    mates: [
      { initials: "CS", name: "Clara", info: "Farmacia · UCM", age: 22, bio: "Le gusta leer, madrugar para ir al campus y mantener la casa sin ruido por las noches.", tags: ["Madrugadora", "Silencio estudio", "Orden alto"] }
    ]
  },
  {
    id: 5,
    title: "Estudio individual en Argüelles (Sin compartir)",
    zone: "moncloa",
    district: "Argüelles · Madrid",
    price: 760,
    housingType: "solo",
    roommates: 0,
    verified: true,
    public: true,
    pro: true,
    bills: true,
    video: true,
    inviteCode: "",
    description: "Opción perfecta si prefieres vivir sin compartir: estudio completo para ti solo a 6 minutos andando de UCM/UPM, con cocina equipada, baño propio y zona de estudio.",
    specs: { size: "32 m²", bed: "Cama 150 cm", floor: "5ª planta ascensor", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "5 meses", contract: "Contrato temporada legal", rules: "Todo incluido (luz, agua, wifi)" },
    amenities: ["Uso individual", "Cocina propia", "Baño privado", "Gastos incluidos", "Aire acondicionado"],
    profile: { schedule: "balanced", cleanliness: "high", vibe: "quiet", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4335, -3.7142],
    host: { name: "Hugo Vera", initials: "HV", online: true, status: "En línea ahora", activity: "Host Pro · 18 alquileres verificados", response: "12 min", rating: "4.9" },
    reviews: [
      { name: "Elena T.", stay: "Máster 2025-26", text: "Buscaba no compartir piso y fue todo rapidísimo y sin sorpresas en las facturas.", rating: "4.9" }
    ],
    mates: []
  },
  {
    id: 6,
    title: "Habitación exterior en Chamberí",
    zone: "chamberi",
    district: "Vallehermoso · Madrid",
    price: 610,
    housingType: "shared",
    roommates: 3,
    verified: true,
    public: true,
    pro: false,
    bills: true,
    video: false,
    inviteCode: "",
    description: "Habitación grande con ventanal a avenida arbolada. A un paso de Islas Filipinas y Quevedo, perfecta para estudiantes de posgrado o últimos cursos.",
    specs: { size: "16 m²", bed: "Cama 135 cm", floor: "6ª planta", available: "15 de agosto" },
    conditions: { deposit: "1 mes de fianza", minStay: "9 meses", contract: "Empadronamiento posible", rules: "Gastos incluidos hasta tope" },
    amenities: ["Gastos incluidos", "Vestidor", "Ascensor", "Gimnasio cercano"],
    profile: { schedule: "early", cleanliness: "high", vibe: "balanced", pets: "no" },
    images: [
      "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4392, -3.7108],
    host: { name: "Hugo Vera", initials: "HV", online: true, status: "En línea · responde en 12 min", activity: "Última actividad: hace 10 min", response: "12 min", rating: "4.8" },
    reviews: [
      { name: "Elena R.", stay: "2025", text: "Muy luminosa y a poca distancia del campus de Moncloa.", rating: "4.8" }
    ],
    mates: [
      { initials: "HV", name: "Hugo", info: "Economía · CUNEF", age: 23, bio: "Deportista, madrugador y muy ordenado en la cocina.", tags: ["Deporte", "Madrugador", "Sin mascotas"] },
      { initials: "AL", name: "Álvaro", info: "Teleco · UPM", age: 22, bio: "Aficionado a la música y la montaña.", tags: ["Orden alto", "Equilibrado"] }
    ]
  },
  {
    id: 7,
    title: "Loft compartido y creativo en Lavapiés",
    zone: "centro",
    district: "Lavapiés · Madrid",
    price: 460,
    housingType: "shared",
    roommates: 3,
    verified: false,
    public: true,
    pro: false,
    bills: false,
    video: true,
    inviteCode: "",
    description: "Espacio diáfano con techos altos y zona común amplia. Muy bien conectado con Atocha, Cercanías hacia UC3M Getafe/Leganés y Puerta de Toledo.",
    specs: { size: "13 m²", bed: "Cama 120 cm", floor: "1ª planta", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "3 meses", contract: "Flexible por meses", rules: "Se aceptan mascotas pequeñas" },
    amenities: ["Acepta mascotas", "Cercanías Atocha", "Proyector salón", "Bici parking"],
    profile: { schedule: "night", cleanliness: "relaxed", vibe: "social", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4088, -3.7005],
    host: { name: "Sara León", initials: "SL", online: false, status: "Activa hoy", activity: "Última actividad: hace 3 h", response: "35 min", rating: "4.6" },
    reviews: [
      { name: "Leo P.", stay: "Primavera 2025", text: "Espacio original y un barrio con mucha vida y conexión rápida a Atocha.", rating: "4.6" }
    ],
    mates: [
      { initials: "SL", name: "Sara", info: "Bellas Artes · UCM", age: 22, bio: "Suele estudiar y pintar por las tardes-noches. Ambiente muy abierto.", tags: ["Nocturna", "Pet friendly", "Sociable"] }
    ]
  },
  {
    id: 8,
    title: "Residencia privada junto a Retiro (Solo invitación)",
    zone: "retiro",
    district: "Pacífico · Retiro",
    price: 540,
    housingType: "shared",
    roommates: 3,
    verified: true,
    public: false,
    pro: true,
    bills: true,
    video: true,
    inviteCode: "VALLEY24",
    description: "Piso privado recomendado por antiguos alumnos de intercambio. A 5 minutos de Conde de Casal y Metro Pacífico. Código demo: VALLEY24.",
    specs: { size: "14 m²", bed: "Cama 135 cm", floor: "4ª planta", available: "1 de septiembre" },
    conditions: { deposit: "1 mes", minStay: "5 meses", contract: "Contrato bilingüe ES/EN", rules: "Gastos y wifi incluidos" },
    amenities: ["Gastos incluidos", "Contrato bilingüe", "Cerca del Retiro", "Aire acondicionado"],
    profile: { schedule: "balanced", cleanliness: "high", vibe: "balanced", pets: "no" },
    images: [
      "https://images.unsplash.com/photo-1560448075-bb485b067938?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4059, -3.6752],
    host: { name: "Mateo Gil", initials: "MG", online: true, status: "Activo hoy", activity: "Host Pro · Responde en 15 min", response: "15 min", rating: "4.9" },
    reviews: [
      { name: "Claire B.", stay: "Erasmus 2025", text: "Ideal cuando llegas sin conocer Madrid. Todo facilísimo y seguro.", rating: "5.0" }
    ],
    mates: [
      { initials: "MG", name: "Mateo", info: "ADE · UC3M", age: 22, bio: "Muy organizado, le gusta salir a correr por El Retiro.", tags: ["Orden alto", "Bilingüe", "Verificado"] }
    ]
  },
  {
    id: 9,
    title: "Apartamento individual en Getafe Centro (Sin compartir)",
    zone: "getafe",
    district: "Getafe Centro · UC3M",
    price: 630,
    housingType: "solo",
    roommates: 0,
    verified: true,
    public: true,
    pro: false,
    bills: false,
    video: false,
    inviteCode: "",
    description: "Apartamento de 1 dormitorio independiente para vivir sin compartir, a 7 minutos andando del campus de Getafe de la UC3M y a 3 min de Cercanías.",
    specs: { size: "38 m²", bed: "Dormitorio independiente", floor: "2ª planta", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "6 meses", contract: "Seguro de inquilino incluido", rules: "Sin comisiones de agencia" },
    amenities: ["Sin compartir", "Dormitorio aparte", "Cocina equipada", "Cerca UC3M"],
    profile: { schedule: "balanced", cleanliness: "high", vibe: "quiet", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1505691723518-36a5ac3be353?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.3125, -3.7294],
    host: { name: "Carmen Navarro", initials: "CN", online: true, status: "En línea ahora", activity: "Última actividad: hace 6 min · Propietaria directa", response: "10 min", rating: "4.9" },
    reviews: [
      { name: "Raúl S.", stay: "Curso 2025-26", text: "Perfecto para estar a 5 minutos de la UC3M sin tener que compartir.", rating: "4.9" }
    ],
    mates: []
  },
  {
    id: 10,
    title: "Habitación tranquila en Tetuán / Plaza Castilla",
    zone: "chamberi",
    district: "Tetuán · Madrid",
    price: 445,
    housingType: "shared",
    roommates: 3,
    verified: true,
    public: true,
    pro: false,
    bills: true,
    video: true,
    inviteCode: "",
    description: "Excelente conexión directa por Metro Línea 10 y bus a UAM Cantoblanco e IE Tower. Piso luminoso, económico y con gastos incluidos.",
    specs: { size: "11 m²", bed: "Cama 105 cm", floor: "3ª planta ext.", available: "Disponible ya" },
    conditions: { deposit: "1 mes", minStay: "4 meses", contract: "Contrato estudiante", rules: "Gastos incluidos" },
    amenities: ["Gastos incluidos", "Metro L1/L10", "Escritorio amplio", "Lavadora-secadora"],
    profile: { schedule: "early", cleanliness: "medium", vibe: "balanced", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4658, -3.6902],
    host: { name: "Diego Paredes", initials: "DP", online: false, status: "Activo hoy", activity: "Última actividad: hace 45 min", response: "25 min", rating: "4.7" },
    reviews: [
      { name: "Andrés L.", stay: "Semestre", text: "Muy cómodo para subir a Cantoblanco por la mañana sin perder tiempo.", rating: "4.7" }
    ],
    mates: [
      { initials: "DP", name: "Diego", info: "Física · UAM", age: 21, bio: "Sube a Cantoblanco cada mañana, tranquilo y aficionado al ajedrez.", tags: ["Madrugador", "Estudio", "Orden medio"] }
    ]
  },
  {
    id: 11,
    title: "Habitación luminosa en Alcobendas · UAM",
    zone: "chamberi",
    district: "Alcobendas · Norte de Madrid",
    price: 410,
    housingType: "shared",
    roommates: 2,
    verified: true,
    public: true,
    pro: false,
    bills: true,
    video: false,
    inviteCode: "",
    description: "Piso amplio en zona tranquila de Alcobendas, a 8 minutos en Cercanías o bus de UAM Cantoblanco y 20 minutos de Plaza Castilla.",
    specs: { size: "13 m²", bed: "Cama 135 cm", floor: "2ª planta", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "5 meses", contract: "Contrato estudiante", rules: "Gastos incluidos" },
    amenities: ["Gastos incluidos", "Cerca UAM", "Terraza", "Wi-Fi fibra"],
    profile: { schedule: "early", cleanliness: "high", vibe: "quiet", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.5415, -3.6420],
    host: { name: "Beatriz Soler", initials: "BS", online: true, status: "Activa hoy", activity: "Última actividad: hace 15 min · Propietaria verificada", response: "15 min", rating: "4.8" },
    reviews: [
      { name: "Lucía G.", stay: "Curso 2025-26", text: "Perfecto para estudiar en la Autónoma sin pagar precios del centro.", rating: "4.8" }
    ],
    mates: [
      { initials: "BS", name: "Beatriz", info: "Biología · UAM", age: 21, bio: "Tranquila entre semana y muy ordenada.", tags: ["Madrugadora", "Orden alto", "Verificada"] }
    ]
  },
  {
    id: 12,
    title: "Piso compartido junto al campus · Alcalá",
    zone: "retiro",
    district: "Alcalá de Henares · UAH",
    price: 365,
    housingType: "shared",
    roommates: 3,
    verified: true,
    public: true,
    pro: false,
    bills: false,
    video: true,
    inviteCode: "",
    description: "Habitación amplia en el casco histórico de Alcalá de Henares, a pie de las facultades de la UAH y a 6 minutos de Cercanías C-2/C-7 hacia Atocha.",
    specs: { size: "15 m²", bed: "Cama 135 cm", floor: "1ª planta ext.", available: "Disponible ya" },
    conditions: { deposit: "1 mes de fianza", minStay: "6 meses", contract: "Sin comisión de agencia", rules: "Gastos ~35 €/mes" },
    amenities: ["Centro Alcalá", "Cercanías C-2", "Escritorio doble", "Patio interior"],
    profile: { schedule: "balanced", cleanliness: "medium", vibe: "balanced", pets: "ok" },
    images: [
      "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80"
    ],
    markers: [40.4832, -3.3685],
    host: { name: "Javier Mora", initials: "JM", online: true, status: "En línea ahora", activity: "Última actividad: hace 5 min · 9 reseñas", response: "10 min", rating: "4.9" },
    reviews: [
      { name: "Sergio P.", stay: "Curso 2025", text: "Económico, amplio y al lado de todas las facultades de Alcalá.", rating: "4.9" }
    ],
    mates: [
      { initials: "JM", name: "Javier", info: "Historia · UAH", age: 22, bio: "Buen ambiente y piso muy espacioso.", tags: ["Equilibrado", "Verificado"] }
    ]
  }
];

const METRO_STATIONS = {
  "Pinar de Chamartín": [40.4801, -3.6668],
  "Bambú": [40.4767, -3.6763],
  "Chamartín": [40.4721, -3.6824],
  "Plaza de Castilla": [40.4669, -3.6892],
  "Tetuán": [40.4605, -3.6983],
  "Estrecho": [40.4539, -3.7026],
  "Cuatro Caminos": [40.4469, -3.7038],
  "Ríos Rosas": [40.4420, -3.7016],
  "Iglesia": [40.4348, -3.6987],
  "Bilbao": [40.4292, -3.7022],
  "Tribunal": [40.4263, -3.7011],
  "Gran Vía": [40.4198, -3.7016],
  "Sol": [40.4169, -3.7035],
  "Tirso de Molina": [40.4123, -3.7046],
  "Antón Martín": [40.4124, -3.6993],
  "Estación del Arte": [40.4090, -3.6928],
  "Atocha": [40.4066, -3.6892],
  "Menéndez Pelayo": [40.4046, -3.6815],
  "Pacífico": [40.4013, -3.6752],
  "Puente de Vallecas": [40.3979, -3.6691],
  "Nueva Numancia": [40.3952, -3.6626],
  "Portazgo": [40.3928, -3.6562],
  "Alto del Arenal": [40.3899, -3.6448],
  "Sierra de Guadalupe": [40.3821, -3.6248],
  "Villa de Vallecas": [40.3795, -3.6213],
  "Congosto": [40.3724, -3.6186],
  "Valdecarros": [40.3600, -3.5934],
  "Las Rosas": [40.4237, -3.6038],
  "Alsacia": [40.4184, -3.6238],
  "La Elipa": [40.4267, -3.6502],
  "Ventas": [40.4310, -3.6634],
  "Manuel Becerra": [40.4279, -3.6692],
  "Goya": [40.4244, -3.6756],
  "Príncipe de Vergara": [40.4232, -3.6799],
  "Retiro": [40.4209, -3.6859],
  "Banco de España": [40.4192, -3.6950],
  "Sevilla": [40.4182, -3.6993],
  "Ópera": [40.4181, -3.7094],
  "Santo Domingo": [40.4216, -3.7082],
  "Noviciado": [40.4250, -3.7073],
  "San Bernardo": [40.4304, -3.7059],
  "Quevedo": [40.4337, -3.7048],
  "Canal": [40.4384, -3.7043],
  "Villaverde Alto": [40.3413, -3.7118],
  "San Cristóbal": [40.3426, -3.6933],
  "Ciudad de los Ángeles": [40.3601, -3.6941],
  "Hospital 12 de Octubre": [40.3752, -3.6957],
  "Legazpi": [40.3913, -3.6951],
  "Delicias": [40.3985, -3.6940],
  "Palos de la Frontera": [40.4029, -3.6943],
  "Embajadores": [40.4051, -3.7026],
  "Lavapiés": [40.4085, -3.7007],
  "Callao": [40.4202, -3.7058],
  "Plaza de España": [40.4234, -3.7121],
  "Ventura Rodríguez": [40.4273, -3.7138],
  "Argüelles": [40.4307, -3.7160],
  "Moncloa": [40.4348, -3.7192],
  "Alonso Martínez": [40.4275, -3.6957],
  "Colón": [40.4255, -3.6908],
  "Serrano": [40.4253, -3.6867],
  "Velázquez": [40.4252, -3.6836],
  "Lista": [40.4293, -3.6754],
  "Diego de León": [40.4345, -3.6746],
  "Avenida de América": [40.4383, -3.6766],
  "Prosperidad": [40.4437, -3.6749],
  "Alfonso XIII": [40.4480, -3.6691],
  "Arturo Soria": [40.4563, -3.6556],
  "Mar de Cristal": [40.4692, -3.6386],
  "Hortaleza": [40.4748, -3.6499],
  "Alameda de Osuna": [40.4576, -3.5877],
  "Canillejas": [40.4494, -3.6094],
  "Suanzes": [40.4404, -3.6269],
  "Ciudad Lineal": [40.4378, -3.6381],
  "Pueblo Nuevo": [40.4357, -3.6426],
  "Quintana": [40.4337, -3.6476],
  "El Carmen": [40.4317, -3.6572],
  "Núñez de Balboa": [40.4326, -3.6817],
  "Rubén Darío": [40.4335, -3.6890],
  "Chueca": [40.4226, -3.6976],
  "La Latina": [40.4112, -3.7086],
  "Puerta de Toledo": [40.4067, -3.7115],
  "Acacias": [40.4039, -3.7069],
  "Pirámides": [40.4021, -3.7114],
  "Marqués de Vadillo": [40.3982, -3.7166],
  "Urgel": [40.3937, -3.7241],
  "Oporto": [40.3883, -3.7316],
  "Carabanchel": [40.3867, -3.7445],
  "Aluche": [40.3855, -3.7606],
  "Campamento": [40.3948, -3.7681],
  "Casa de Campo": [40.4032, -3.7611],
  "Laguna": [40.3991, -3.7446],
  "Lucero": [40.4054, -3.7453],
  "Alto de Extremadura": [40.4098, -3.7385],
  "Puerta del Ángel": [40.4140, -3.7273],
  "Príncipe Pío": [40.4210, -3.7204],
  "Ciudad Universitaria": [40.4437, -3.7267],
  "Vicente Aleixandre": [40.4465, -3.7186],
  "Guzmán el Bueno": [40.4464, -3.7119],
  "Nuevos Ministerios": [40.4464, -3.6921],
  "República Argentina": [40.4445, -3.6852],
  "O'Donnell": [40.4227, -3.6687],
  "Sainz de Baranda": [40.4152, -3.6694],
  "Conde de Casal": [40.4071, -3.6708],
  "Méndez Álvaro": [40.3958, -3.6778],
  "Usera": [40.3867, -3.7069],
  "Plaza Elíptica": [40.3849, -3.7185],
  "Opañel": [40.3869, -3.7232],
  "Carpetana": [40.3924, -3.7414],
  "Estadio Metropolitano": [40.4328, -3.5993],
  "San Blas": [40.4268, -3.6152],
  "Simancas": [40.4275, -3.6256],
  "Ascao": [40.4301, -3.6409],
  "Cartagena": [40.4394, -3.6725],
  "Gregorio Marañón": [40.4383, -3.6913],
  "Alonso Cano": [40.4385, -3.6991],
  "Islas Filipinas": [40.4387, -3.7136],
  "Francos Rodríguez": [40.4567, -3.7124],
  "Peñagrande": [40.4757, -3.7169],
  "Lacoma": [40.4848, -3.7235],
  "Pitis": [40.4950, -3.7273],
  "Colombia": [40.4565, -3.6768],
  "Pinar del Rey": [40.4682, -3.6486],
  "Feria de Madrid": [40.4641, -3.6164],
  "Aeropuerto T1-T2-T3": [40.4685, -3.5695],
  "Barajas": [40.4760, -3.5829],
  "Aeropuerto T4": [40.4918, -3.5932],
  "Paco de Lucía": [40.4995, -3.7098],
  "Herrera Oria": [40.4844, -3.7076],
  "Barrio del Pilar": [40.4770, -3.7031],
  "Ventilla": [40.4700, -3.6959],
  "Pío XII": [40.4525, -3.6756],
  "Concha Espina": [40.4494, -3.6788],
  "Cruz del Rayo": [40.4445, -3.6784],
  "Ibiza": [40.4184, -3.6736],
  "Estrella": [40.4106, -3.6611],
  "Pavones": [40.4004, -3.6353],
  "Vicálvaro": [40.4044, -3.6087],
  "Puerta de Arganda": [40.4014, -3.5955],
  "Hospital Infanta Sofía": [40.5594, -3.6114],
  "Alcobendas / Baunatal": [40.5535, -3.6350],
  "La Moraleja": [40.5318, -3.6361],
  "Las Tablas": [40.5082, -3.6695],
  "Tres Olivos": [40.5008, -3.6952],
  "Fuencarral": [40.4945, -3.6929],
  "Begoña": [40.4793, -3.6860],
  "Cuzco": [40.4586, -3.6897],
  "Santiago Bernabéu": [40.4521, -3.6908],
  "Lago": [40.4167, -3.7354],
  "Batán": [40.4078, -3.7532],
  "Colonia Jardín": [40.3970, -3.7746],
  "Cuatro Vientos": [40.3769, -3.7916],
  "Puerta del Sur": [40.3455, -3.8122],
  "Abrantes": [40.3808, -3.7279],
  "Pan Bendito": [40.3756, -3.7339],
  "San Francisco": [40.3728, -3.7393],
  "Carabanchel Alto": [40.3708, -3.7517],
  "La Peseta": [40.3646, -3.7575],
  "La Fortuna": [40.3578, -3.7793]
};

const METRO_LINES = [
  { id: "L1", label: "L1", color: "#2fb4e9", stations: ["Pinar de Chamartín", "Bambú", "Chamartín", "Plaza de Castilla", "Tetuán", "Estrecho", "Cuatro Caminos", "Ríos Rosas", "Iglesia", "Bilbao", "Tribunal", "Gran Vía", "Sol", "Tirso de Molina", "Antón Martín", "Estación del Arte", "Atocha", "Menéndez Pelayo", "Pacífico", "Puente de Vallecas", "Nueva Numancia", "Portazgo", "Alto del Arenal", "Sierra de Guadalupe", "Villa de Vallecas", "Congosto", "Valdecarros"] },
  { id: "L2", label: "L2", color: "#ee2e24", stations: ["Las Rosas", "Alsacia", "La Elipa", "Ventas", "Manuel Becerra", "Goya", "Príncipe de Vergara", "Retiro", "Banco de España", "Sevilla", "Sol", "Ópera", "Santo Domingo", "Noviciado", "San Bernardo", "Quevedo", "Canal", "Cuatro Caminos"] },
  { id: "L3", label: "L3", color: "#f2c300", stations: ["Villaverde Alto", "San Cristóbal", "Ciudad de los Ángeles", "Hospital 12 de Octubre", "Legazpi", "Delicias", "Palos de la Frontera", "Embajadores", "Lavapiés", "Sol", "Callao", "Plaza de España", "Ventura Rodríguez", "Argüelles", "Moncloa"] },
  { id: "L4", label: "L4", color: "#9c5c26", stations: ["Argüelles", "San Bernardo", "Bilbao", "Alonso Martínez", "Colón", "Serrano", "Velázquez", "Goya", "Lista", "Diego de León", "Avenida de América", "Prosperidad", "Alfonso XIII", "Arturo Soria", "Mar de Cristal", "Hortaleza", "Pinar de Chamartín"] },
  { id: "L5", label: "L5", color: "#86c440", stations: ["Alameda de Osuna", "Canillejas", "Suanzes", "Ciudad Lineal", "Pueblo Nuevo", "Quintana", "El Carmen", "Ventas", "Diego de León", "Núñez de Balboa", "Rubén Darío", "Alonso Martínez", "Chueca", "Gran Vía", "Callao", "Ópera", "La Latina", "Puerta de Toledo", "Acacias", "Pirámides", "Marqués de Vadillo", "Urgel", "Oporto", "Carabanchel", "Aluche", "Campamento", "Casa de Campo"] },
  { id: "L6", label: "L6", color: "#828a91", stations: ["Laguna", "Lucero", "Alto de Extremadura", "Puerta del Ángel", "Príncipe Pío", "Argüelles", "Moncloa", "Ciudad Universitaria", "Vicente Aleixandre", "Guzmán el Bueno", "Cuatro Caminos", "Nuevos Ministerios", "República Argentina", "Avenida de América", "Diego de León", "Manuel Becerra", "O'Donnell", "Sainz de Baranda", "Conde de Casal", "Pacífico", "Méndez Álvaro", "Legazpi", "Usera", "Plaza Elíptica", "Opañel", "Oporto", "Carpetana", "Laguna"] },
  { id: "L7", label: "L7", color: "#f7941d", stations: ["Estadio Metropolitano", "San Blas", "Simancas", "Ascao", "Pueblo Nuevo", "Cartagena", "Avenida de América", "Gregorio Marañón", "Alonso Cano", "Canal", "Islas Filipinas", "Guzmán el Bueno", "Francos Rodríguez", "Peñagrande", "Lacoma", "Pitis"] },
  { id: "L8", label: "L8", color: "#ec619f", stations: ["Nuevos Ministerios", "Colombia", "Pinar del Rey", "Mar de Cristal", "Feria de Madrid", "Aeropuerto T1-T2-T3", "Barajas", "Aeropuerto T4"] },
  { id: "L9", label: "L9", color: "#9b268e", stations: ["Paco de Lucía", "Herrera Oria", "Barrio del Pilar", "Ventilla", "Plaza de Castilla", "Pío XII", "Colombia", "Concha Espina", "Cruz del Rayo", "Avenida de América", "Núñez de Balboa", "Príncipe de Vergara", "Ibiza", "Sainz de Baranda", "Estrella", "Pavones", "Vicálvaro", "Puerta de Arganda"] },
  { id: "L10", label: "L10", color: "#005ca9", stations: ["Hospital Infanta Sofía", "Alcobendas / Baunatal", "La Moraleja", "Las Tablas", "Tres Olivos", "Fuencarral", "Begoña", "Chamartín", "Plaza de Castilla", "Cuzco", "Santiago Bernabéu", "Nuevos Ministerios", "Gregorio Marañón", "Alonso Martínez", "Tribunal", "Plaza de España", "Príncipe Pío", "Lago", "Batán", "Casa de Campo", "Colonia Jardín", "Cuatro Vientos", "Puerta del Sur"] },
  { id: "L11", label: "L11", color: "#008e5b", stations: ["Plaza Elíptica", "Abrantes", "Pan Bendito", "San Francisco", "Carabanchel Alto", "La Peseta", "La Fortuna"] }
];

const CERCANIAS_STATIONS = {
  "Chamartín-Clara Campoamor": [40.4721, -3.6824],
  "Nuevos Ministerios": [40.4464, -3.6921],
  "Recoletos": [40.4209, -3.6908],
  "Sol": [40.4169, -3.7035],
  "Atocha": [40.4065, -3.6905],
  "Méndez Álvaro": [40.3958, -3.6778],
  "Delicias": [40.3992, -3.6937],
  "Pirámides": [40.4021, -3.7114],
  "Príncipe Pío": [40.4210, -3.7204],
  "Embajadores": [40.4051, -3.7026],
  "Laguna": [40.3991, -3.7446],
  "Aluche": [40.3855, -3.7606],
  "Fuencarral": [40.4945, -3.6860],
  "Cantoblanco Universidad": [40.5446, -3.6997],
  "Universidad Pontificia de Comillas": [40.5535, -3.6845],
  "Valdelasfuentes": [40.5478, -3.6552],
  "Alcobendas-S.S. Reyes": [40.5472, -3.6365],
  "El Goloso": [40.5673, -3.7120],
  "Tres Cantos": [40.6001, -3.7131],
  "Villaverde Bajo": [40.3515, -3.6838],
  "Villaverde Alto": [40.3413, -3.7118],
  "Las Margaritas-Universidad": [40.3230, -3.7294],
  "Getafe Centro": [40.3095, -3.7327],
  "Getafe Sector 3": [40.2903, -3.7418],
  "Parla": [40.2400, -3.7681],
  "San Cristóbal Industrial": [40.3348, -3.6908],
  "Getafe Industrial": [40.3039, -3.7117],
  "Pinto": [40.2432, -3.6989],
  "Valdemoro": [40.1886, -3.6697],
  "Móstoles-El Soto": [40.3292, -3.8824],
  "Móstoles": [40.3223, -3.8648],
  "Las Retamas": [40.3414, -3.8414],
  "Alcorcón": [40.3501, -3.8299],
  "San José de Valderas": [40.3578, -3.8091],
  "Cuatro Vientos": [40.3769, -3.7916],
  "Las Águilas": [40.3792, -3.7764],
  "Fanjul": [40.3822, -3.7685],
  "Doce de Octubre": [40.3746, -3.6960],
  "Orcasitas": [40.3652, -3.7042],
  "Puente Alcocer": [40.3484, -3.7097],
  "Zarzaquemada": [40.3358, -3.7460],
  "Leganés": [40.3290, -3.7712],
  "Parque Polvoranca": [40.3112, -3.7824],
  "La Serna": [40.2943, -3.7905],
  "Fuenlabrada": [40.2842, -3.7995],
  "Humanes": [40.2564, -3.8286],
  "Asamblea de Madrid-Entrevías": [40.3822, -3.6710],
  "El Pozo": [40.3758, -3.6581],
  "Vallecas": [40.3808, -3.6242],
  "Santa Eugenia": [40.3806, -3.6062],
  "Vicálvaro": [40.3948, -3.5994],
  "Coslada": [40.4237, -3.5625],
  "San Fernando": [40.4398, -3.5284],
  "Torrejón de Ardoz": [40.4552, -3.4789],
  "Soto del Henares": [40.4648, -3.4439],
  "La Garena": [40.4793, -3.3958],
  "Alcalá de Henares": [40.4892, -3.3669],
  "Alcalá de Henares Universidad": [40.5060, -3.3372],
  "Aravaca": [40.4487, -3.7848],
  "Pozuelo": [40.4472, -3.8065],
  "El Barrial-C.C. Pozuelo": [40.4631, -3.8281],
  "Majadahonda": [40.4659, -3.8548],
  "Las Rozas": [40.4930, -3.8758],
  "Pinar de las Rozas": [40.5262, -3.8902],
  "Pitis": [40.4950, -3.7273],
  "Mirasierra-Paco de Lucía": [40.4995, -3.7098],
  "Ramón y Cajal": [40.4910, -3.6948],
  "Fuente de la Mora": [40.4848, -3.6634],
  "Valdebebas": [40.4832, -3.6164],
  "Aeropuerto T4": [40.4918, -3.5932]
};

const CERCANIAS_CAMPUS_NOTES = {
  "Cantoblanco Universidad": "Acceso directo Campus UAM Cantoblanco",
  "Las Margaritas-Universidad": "Campus UC3M Getafe (5 min a pie)",
  "Getafe Centro": "Campus UC3M Getafe (8 min a pie)",
  "Leganés": "Campus UC3M Leganés (6 min a pie)",
  "Móstoles-El Soto": "Campus URJC Móstoles (8 min a pie)",
  "Alcalá de Henares": "UAH Facultades Casco Histórico",
  "Alcalá de Henares Universidad": "UAH Campus Científico-Tecnológico",
  "Vicálvaro": "Campus URJC Vicálvaro",
  "Vallecas": "UPM Campus Sur (Vallecas)",
  "Universidad Pontificia de Comillas": "Campus Comillas Cantoblanco"
};

const CERCANIAS_LINES = [
  { id: "C-1", label: "C-1", color: "#75b6e0", stations: ["Príncipe Pío", "Pirámides", "Delicias", "Méndez Álvaro", "Atocha", "Recoletos", "Nuevos Ministerios", "Chamartín-Clara Campoamor", "Fuente de la Mora", "Valdebebas", "Aeropuerto T4"] },
  { id: "C-2", label: "C-2", color: "#00954c", stations: ["Chamartín-Clara Campoamor", "Nuevos Ministerios", "Recoletos", "Atocha", "Asamblea de Madrid-Entrevías", "El Pozo", "Vallecas", "Santa Eugenia", "Vicálvaro", "Coslada", "San Fernando", "Torrejón de Ardoz", "Soto del Henares", "La Garena", "Alcalá de Henares", "Alcalá de Henares Universidad"] },
  { id: "C-3", label: "C-3", color: "#8b2682", stations: ["Chamartín-Clara Campoamor", "Nuevos Ministerios", "Sol", "Atocha", "Villaverde Bajo", "San Cristóbal Industrial", "Getafe Industrial", "Pinto", "Valdemoro"] },
  { id: "C-4a", label: "C-4a", color: "#00529b", stations: ["Parla", "Getafe Sector 3", "Getafe Centro", "Las Margaritas-Universidad", "Villaverde Alto", "Villaverde Bajo", "Atocha", "Sol", "Nuevos Ministerios", "Chamartín-Clara Campoamor", "Fuencarral", "Cantoblanco Universidad", "Universidad Pontificia de Comillas", "Valdelasfuentes", "Alcobendas-S.S. Reyes"] },
  { id: "C-4b", label: "C-4b", color: "#2c74b3", stations: ["Cantoblanco Universidad", "El Goloso", "Tres Cantos"] },
  { id: "C-5", label: "C-5", color: "#f9b000", stations: ["Móstoles-El Soto", "Móstoles", "Las Retamas", "Alcorcón", "San José de Valderas", "Cuatro Vientos", "Las Águilas", "Fanjul", "Aluche", "Laguna", "Embajadores", "Atocha", "Méndez Álvaro", "Doce de Octubre", "Orcasitas", "Puente Alcocer", "Villaverde Alto", "Zarzaquemada", "Leganés", "Parque Polvoranca", "La Serna", "Fuenlabrada", "Humanes"] },
  { id: "C-7", label: "C-7", color: "#e30613", stations: ["Alcalá de Henares", "La Garena", "Soto del Henares", "Torrejón de Ardoz", "San Fernando", "Coslada", "Vicálvaro", "Santa Eugenia", "Vallecas", "El Pozo", "Asamblea de Madrid-Entrevías", "Atocha", "Recoletos", "Nuevos Ministerios", "Chamartín-Clara Campoamor", "Ramón y Cajal", "Mirasierra-Paco de Lucía", "Pitis", "Las Rozas", "Majadahonda", "El Barrial-C.C. Pozuelo", "Pozuelo", "Aravaca", "Príncipe Pío"] },
  { id: "C-10", label: "C-10", color: "#8ec31f", stations: ["Pinar de las Rozas", "Las Rozas", "Majadahonda", "El Barrial-C.C. Pozuelo", "Pozuelo", "Aravaca", "Príncipe Pío", "Pirámides", "Delicias", "Méndez Álvaro", "Atocha", "Recoletos", "Nuevos Ministerios", "Chamartín-Clara Campoamor", "Fuente de la Mora", "Valdebebas", "Aeropuerto T4"] }
];

function buildStationLinesIndex(lines) {
  const index = new Map();
  lines.forEach((line) => {
    line.stations.forEach((name) => {
      if (!index.has(name)) index.set(name, []);
      const arr = index.get(name);
      if (!arr.some((x) => x.id === line.id)) {
        arr.push({ id: line.id, label: line.label, color: line.color });
      }
    });
  });
  return index;
}

const METRO_STATION_LINES = buildStationLinesIndex(METRO_LINES);
const CERCANIAS_STATION_LINES = buildStationLinesIndex(CERCANIAS_LINES);

const DEFAULT_STATE = {
  university: "complutense",
  referencePoint: { mode: "university", presetId: "sol", label: "", latlng: null },
  showMetro: false,
  activeMetroLine: "all",
  showCercanias: false,
  activeCercaniasLine: "all",
  favorites: [1, 3],
  compareIds: null,
  unlockedPrivateIds: [],
  customListings: [],
  customReviews: {},
  profile: {
    name: "Ana Martín",
    initials: "AM",
    universityLabel: "Estudiante verificada · UCM",
    anonymousMode: false,
    photo: true,
    university: true,
    contact: false,
    schedule: "balanced",
    cleanliness: "high",
    vibe: "balanced",
    pets: "ok"
  },
  threads: {
    1: {
      listingId: 1,
      host: INITIAL_LISTINGS[0].host,
      listingTitle: INITIAL_LISTINGS[0].title,
      unread: 1,
      messages: [
        { sender: "received", text: "¡Hola! Vi que te interesa la habitación en Moncloa. ¿Acabas de llegar a Madrid o ya estás por aquí?", time: "Hoy, 10:32" }
      ]
    },
    3: {
      listingId: 3,
      host: INITIAL_LISTINGS[2].host,
      listingTitle: INITIAL_LISTINGS[2].title,
      unread: 0,
      messages: [
        { sender: "sent", text: "Hola Sofía, ¿el balcón da a calle tranquila?", time: "Ayer, 18:15" },
        { sender: "received", text: "¡Sí! Es semipeatonal y apenas hay ruido por la noche. Si quieres hacemos videollamada o visita.", time: "Ayer, 18:21" }
      ]
    }
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      referencePoint: { ...DEFAULT_STATE.referencePoint, ...(parsed.referencePoint || {}) },
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      threads: parsed.threads || structuredClone(DEFAULT_STATE.threads)
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast("Almacenamiento local lleno: reduce el número o tamaño de fotos.");
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

const $ = (s) => document.querySelector(s);
const grid = $("#listingGrid");

let currentView = "search";
let activeDetailId = null;
let activePhotoIndex = 0;
let activeThreadId = null;
let isPickingMapPoint = false;
let madridMap = null;
let listingMarkersLayer = null;
let metroLayerGroup = null;
let cercaniasLayerGroup = null;
let refPointMarker = null;
let radiusCircle = null;
let routePolyline = null;
let videoTimer = null;
let videoStep = 0;
let videoPlaying = false;
let compareCollapsed = false;
let uploadedPublishPhotos = [];
let addressSearchTimer = null;
let addressAbortController = null;
let addressResults = [];
let activeSuggestionIndex = -1;
const nominatimCache = new Map();

function getAllListings() {
  const combined = [...state.customListings, ...INITIAL_LISTINGS];
  return combined.map(enrichListing);
}

function getSelectedUniversity() {
  return UNIVERSITIES.find((u) => u.id === state.university) || UNIVERSITIES[0];
}

function getListingCoords(listing) {
  const m = listing.markers;
  if (Array.isArray(m) && m.length === 2 && m[0] >= 39 && m[0] <= 42 && m[1] >= -5 && m[1] <= -2) {
    return m;
  }
  return ZONE_COORDS[listing.zone] || [40.4168, -3.7038];
}

function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function getActiveReferencePoint() {
  const rp = state.referencePoint || DEFAULT_STATE.referencePoint;
  if (rp.mode === "preset" && REFERENCE_PRESETS[rp.presetId]) {
    const preset = REFERENCE_PRESETS[rp.presetId];
    return { ...preset, mode: "preset", presetId: rp.presetId, isCustom: true };
  }
  if (rp.mode === "custom" && Array.isArray(rp.latlng) && rp.latlng.length === 2) {
    const [lat, lng] = rp.latlng;
    const label = rp.label || `Punto fijado (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
    const short = rp.short || (rp.label ? rp.label.split(",")[0].slice(0, 18) : "Punto fijado");
    return {
      label,
      short,
      latlng: rp.latlng,
      mode: "custom",
      isCustom: true
    };
  }
  const uni = getSelectedUniversity();
  return { label: uni.name, short: uni.short, latlng: uni.coords, mode: "university", isCustom: false };
}

function computeCommute(listing, refPoint) {
  const coords = getListingCoords(listing);
  const distanceKm = +haversineKm(coords, refPoint.latlng).toFixed(1);
  const minutes = Math.max(5, Math.min(70, Math.round(4 + distanceKm * 2.8)));
  const proximity = minutes <= 15 ? "near" : minutes <= 25 ? "medium" : "far";
  return { commute: minutes, distanceKm, proximity };
}

function findNearestStation(coords, stationsMap, linesIndex, mode) {
  let bestName = "";
  let bestDist = Infinity;
  for (const [name, pos] of Object.entries(stationsMap)) {
    const d = haversineKm(coords, pos);
    if (d < bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  const distanceKm = +bestDist.toFixed(2);
  const walkMinutes = Math.max(1, Math.round(bestDist * 15.5));
  const lines = linesIndex.get(bestName) || [];
  return {
    mode,
    icon: mode === "cercanias" ? "🚆" : "🚇",
    name: bestName,
    coords: stationsMap[bestName],
    distanceKm,
    walkMinutes,
    lines
  };
}

function getListingTransitInfo(coords) {
  const nearestMetro = findNearestStation(coords, METRO_STATIONS, METRO_STATION_LINES, "metro");
  const nearestCercanias = findNearestStation(coords, CERCANIAS_STATIONS, CERCANIAS_STATION_LINES, "cercanias");
  const primary = (nearestMetro.distanceKm <= 1.8 || nearestMetro.distanceKm <= nearestCercanias.distanceKm)
    ? nearestMetro
    : nearestCercanias;
  return { nearestMetro, nearestCercanias, primaryTransit: primary };
}

function renderTransitBadges(lines) {
  return (lines || []).map((l) => {
    const dark = l.id === "L3" || l.id === "C-5" ? " dark-text" : "";
    return `<span class="transit-line-badge${dark}" style="background:${l.color}">${l.label}</span>`;
  }).join("");
}

function getListingStayMeta(listing) {
  const availStr = (listing.specs?.available || "").toLowerCase();
  const availabilityType = listing.availabilityType ||
    (availStr.includes("sept") || availStr.includes("agosto") || availStr.includes("octub") ? "september" : "now");

  let minStayMonths = Number(listing.minStayMonths);
  if (!Number.isFinite(minStayMonths) || minStayMonths <= 0) {
    const match = String(listing.conditions?.minStay || "").match(/(\d+)/);
    minStayMonths = match ? Number(match[1]) : 5;
  }
  const acceptsSemester = minStayMonths <= 5;
  const availabilityLabel = availabilityType === "now" ? "Disponible ya" : (listing.specs?.available || "Septiembre");
  return { availabilityType, minStayMonths, acceptsSemester, availabilityLabel };
}

function computeCompatibility(listing) {
  const p = state.profile;
  const lp = listing.profile || { schedule: "balanced", cleanliness: "medium", vibe: "balanced", pets: "ok" };
  let score = 74;
  if (listing.housingType === "solo") {
    score += p.vibe === "quiet" ? 18 : 11;
    if (listing.bills) score += 4;
    if (listing.verified) score += 4;
    return Math.min(99, score);
  }
  if (p.schedule === lp.schedule) score += 8;
  else if (p.schedule === "balanced" || lp.schedule === "balanced") score += 4;
  if (p.cleanliness === lp.cleanliness) score += 8;
  else if (p.cleanliness === "medium" || lp.cleanliness === "medium") score += 3;
  if (p.vibe === lp.vibe) score += 6;
  else if (p.vibe === "balanced" || lp.vibe === "balanced") score += 3;
  if (p.pets === lp.pets || lp.pets === "ok") score += 3;
  return Math.min(99, Math.max(62, score));
}

function enrichListing(raw) {
  const ref = getActiveReferencePoint();
  const coords = getListingCoords(raw);
  const { commute, distanceKm, proximity } = computeCommute(raw, ref);
  const { nearestMetro, nearestCercanias, primaryTransit } = getListingTransitInfo(coords);
  const stayMeta = getListingStayMeta(raw);
  const compatibility = computeCompatibility(raw);
  const extraReviews = state.customReviews[raw.id] || [];
  const reviews = [...extraReviews, ...(raw.reviews || [])];
  const unlocked = raw.public || raw.isMine || state.unlockedPrivateIds.includes(raw.id);
  return {
    ...raw,
    markers: coords,
    commute,
    distanceKm,
    proximity,
    nearestMetro,
    nearestCercanias,
    primaryTransit,
    stayMeta,
    compatibility,
    reviews,
    unlocked
  };
}

const PARTNER_AD = {
  tag: "Publicidad · Partner estudiante",
  title: "Fibra 1Gb + Seguro de fianza desde 14 €/mes",
  description: "Pack especial llegada a Madrid sin permanencia y protección de depósito para estudiantes.",
  cta: "Ver ventaja",
  toast: "Ventaja partner activada: código ROOMIE-MADRID para fibra y seguro de inquilino."
};

function getMonthlyCostInfo(listing) {
  const estimatedBills = listing.bills ? 0 : 45;
  const totalMonthly = listing.price + estimatedBills;
  const summaryLabel = listing.bills
    ? "Gastos incluidos · sin sorpresas"
    : `+ ~${estimatedBills} € gastos · total ~${totalMonthly} €/mes`;
  return { estimatedBills, totalMonthly, summaryLabel };
}

function getBookingFee(listing) {
  if (listing.pro) {
    return { rate: 0, amount: 0, label: "0 € (incluida en Host Pro)" };
  }
  const amount = Math.round(listing.price * 0.04);
  return { rate: 0.04, amount, label: `${amount} € (4% protección Roomie)` };
}

function getCompatibilityReasons(listing) {
  if (listing.housingType === "solo") {
    return ["✓ Privacidad total sin compartir", listing.bills ? "✓ Gastos cerrados" : "✓ Contrato transparente"];
  }
  const p = state.profile;
  const lp = listing.profile || {};
  const reasons = [];
  if (p.schedule === lp.schedule || lp.schedule === "balanced") reasons.push("✓ Horario compatible");
  if (p.cleanliness === lp.cleanliness || lp.cleanliness === "medium") reasons.push("✓ Orden en casa similar");
  if (p.vibe === lp.vibe || lp.vibe === "balanced") reasons.push("✓ Ambiente afín");
  if (p.pets === lp.pets || lp.pets === "ok") reasons.push("✓ Mascotas compatibles");
  return reasons.length ? reasons : ["✓ Perfil estudiantil verificado"];
}

function buildUniversityOptions() {
  const groups = {};
  UNIVERSITIES.forEach((u) => {
    if (!groups[u.group]) groups[u.group] = [];
    groups[u.group].push(u);
  });
  return Object.entries(groups).map(([group, items]) =>
    `<optgroup label="${group}">${items.map((u) => `<option value="${u.id}">${u.name}</option>`).join("")}</optgroup>`
  ).join("");
}

function populateUniversities() {
  const markup = buildUniversityOptions();
  $("#university").innerHTML = markup;
  $("#university").value = state.university;
  const arrivalSelect = $("#arrivalUniversity");
  if (arrivalSelect) {
    arrivalSelect.innerHTML = markup;
    arrivalSelect.value = state.university;
  }
}

function populateReferencePoints() {
  const groups = {};
  Object.entries(REFERENCE_PRESETS).forEach(([id, item]) => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push({ id, ...item });
  });
  const groupHtml = Object.entries(groups).map(([group, items]) =>
    `<optgroup label="${group}">${items.map((p) => `<option value="${p.id}">📍 ${p.label}</option>`).join("")}</optgroup>`
  ).join("");
  $("#refPointSelect").innerHTML =
    `<option value="university">🎓 Campus seleccionado</option>` +
    groupHtml +
    `<option value="pick-on-map">🗺️ Fijar punto en el mapa...</option>`;
}

function syncReferencePointUI() {
  const ref = getActiveReferencePoint();
  const select = $("#refPointSelect");
  let customOpt = select.querySelector('option[value="custom"]');
  if (ref.mode === "custom") {
    if (!customOpt) {
      customOpt = document.createElement("option");
      customOpt.value = "custom";
      select.insertBefore(customOpt, select.querySelector('option[value="pick-on-map"]'));
    }
    customOpt.textContent = `📌 ${ref.label}`;
    select.value = "custom";
  } else {
    if (customOpt) customOpt.remove();
    select.value = ref.mode === "preset" ? ref.presetId : "university";
  }
  $("#resetMapPointBtn").hidden = !ref.isCustom;
}

function setPickingMapPoint(active) {
  isPickingMapPoint = active;
  $("#pickMapPointBtn").classList.toggle("active", active);
  $("#pickMapPointBtn").textContent = active ? "✕ Cancelar selección" : "📍 Fijar punto en mapa";
  $("#mapPinBanner").hidden = !active;
  const mapEl = $("#madridMap");
  if (mapEl) mapEl.classList.toggle("picking-point", active);
}

function setCustomReferencePoint(latlng, label = "", shortLabel = "") {
  const cleanLabel = label || `Punto en mapa (${latlng[0].toFixed(3)}, ${latlng[1].toFixed(3)})`;
  const cleanShort = shortLabel || (label ? label.split(",")[0].trim().slice(0, 18) : "Punto fijado");
  state.referencePoint = {
    mode: "custom",
    presetId: "",
    label: cleanLabel,
    short: cleanShort,
    latlng
  };
  saveState();
  setPickingMapPoint(false);
  setView("search");
  if (madridMap) madridMap.panTo(latlng);
  showToast(`Referencia fijada: ${cleanLabel}`);
}

/* OpenStreetMap Nominatim Address Search (Comunidad de Madrid) */
function searchLocalPlaces(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const matches = [];

  UNIVERSITIES.forEach((u) => {
    if (u.name.toLowerCase().includes(q) || u.short.toLowerCase().includes(q)) {
      matches.push({ title: u.name, subtitle: "Universidad / Campus · Madrid", tag: "Campus", latlng: u.coords, short: u.short });
    }
  });
  Object.values(REFERENCE_PRESETS).forEach((p) => {
    if (p.label.toLowerCase().includes(q) || p.short.toLowerCase().includes(q)) {
      matches.push({ title: p.label, subtitle: p.group, tag: "Zona", latlng: p.latlng, short: p.short });
    }
  });
  Object.entries(METRO_STATIONS).forEach(([name, coords]) => {
    if (name.toLowerCase().includes(q)) {
      const lines = (METRO_STATION_LINES.get(name) || []).map((l) => l.label).join(", ");
      matches.push({ title: `Metro ${name}`, subtitle: `Boca de Metro · ${lines}`, tag: "Metro", latlng: coords, short: name });
    }
  });
  Object.entries(CERCANIAS_STATIONS).forEach(([name, coords]) => {
    if (name.toLowerCase().includes(q)) {
      const lines = (CERCANIAS_STATION_LINES.get(name) || []).map((l) => l.label).join(", ");
      matches.push({ title: `Cercanías ${name}`, subtitle: `Renfe Cercanías · ${lines}`, tag: "Tren", latlng: coords, short: name.split("-")[0] });
    }
  });

  return matches.slice(0, 3);
}

function formatNominatimItem(item) {
  const addr = item.address || {};
  const primary = item.name ||
    [addr.road, addr.house_number].filter(Boolean).join(" ") ||
    (item.display_name || "").split(",")[0].trim();
  const area = addr.suburb || addr.neighbourhood || addr.city_district || addr.city || addr.town || addr.village || "Comunidad de Madrid";
  const short = primary.slice(0, 18);
  return {
    title: primary,
    subtitle: `${area} · OpenStreetMap`,
    tag: "Calle",
    latlng: [parseFloat(item.lat), parseFloat(item.lon)],
    short
  };
}

function hideAddressSuggestions() {
  const box = $("#addressSuggestions");
  const input = $("#addressSearchInput");
  if (box) box.hidden = true;
  if (input) input.setAttribute("aria-expanded", "false");
  activeSuggestionIndex = -1;
}

function renderAddressSuggestions(items, emptyMessage = "") {
  const box = $("#addressSuggestions");
  const input = $("#addressSearchInput");
  if (!box || !input) return;
  addressResults = items;
  activeSuggestionIndex = -1;

  if (!items.length) {
    if (emptyMessage) {
      box.innerHTML = `<div class="address-suggestion-empty">${escapeHtml(emptyMessage)}</div>`;
      box.hidden = false;
      input.setAttribute("aria-expanded", "true");
    } else {
      hideAddressSuggestions();
    }
    return;
  }

  box.innerHTML = items.map((item, idx) => `
    <button type="button" class="address-suggestion-item" role="option" data-addr-idx="${idx}">
      <strong><span class="address-suggestion-tag">${escapeHtml(item.tag)}</span>${escapeHtml(item.title)}</strong>
      <small>${escapeHtml(item.subtitle)}</small>
    </button>
  `).join("");
  box.hidden = false;
  input.setAttribute("aria-expanded", "true");

  box.querySelectorAll("[data-addr-idx]").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      selectAddressSuggestion(Number(btn.dataset.addrIdx));
    });
  });
}

function selectAddressSuggestion(index) {
  const item = addressResults[index];
  if (!item || !Array.isArray(item.latlng)) return;
  const input = $("#addressSearchInput");
  if (input) input.value = item.title;
  hideAddressSuggestions();
  setCustomReferencePoint(item.latlng, item.title, item.short);
  if (madridMap) madridMap.setView(item.latlng, 13);
}

async function fetchNominatimMadrid(query) {
  const key = query.trim().toLowerCase();
  if (nominatimCache.has(key)) return nominatimCache.get(key);

  if (addressAbortController) addressAbortController.abort();
  addressAbortController = new AbortController();

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "es");
  url.searchParams.set("viewbox", "-4.58,41.16,-3.05,39.88");
  url.searchParams.set("bounded", "1");
  url.searchParams.set("accept-language", "es");
  url.searchParams.set("q", query);

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal: addressAbortController.signal
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const formatted = (Array.isArray(data) ? data : [])
    .filter((d) => d.lat && d.lon)
    .map(formatNominatimItem);
  nominatimCache.set(key, formatted);
  return formatted;
}

function handleAddressInput(rawQuery) {
  const query = rawQuery.trim();
  clearTimeout(addressSearchTimer);
  const spinner = $("#addressSpinner");

  if (query.length < 2) {
    if (spinner) spinner.hidden = true;
    hideAddressSuggestions();
    return;
  }

  const localMatches = searchLocalPlaces(query);
  if (localMatches.length) {
    renderAddressSuggestions(localMatches);
  }

  if (query.length < 3) {
    if (spinner) spinner.hidden = true;
    return;
  }

  addressSearchTimer = setTimeout(async () => {
    if (spinner) spinner.hidden = false;
    try {
      const remote = await fetchNominatimMadrid(query);
      const seen = new Set();
      const merged = [...remote, ...localMatches].filter((item) => {
        const k = item.title.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }).slice(0, 7);

      if ($("#addressSearchInput")?.value.trim() !== query) return;
      renderAddressSuggestions(
        merged,
        merged.length ? "" : "No encontramos esa dirección en la Comunidad de Madrid."
      );
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (localMatches.length) {
        renderAddressSuggestions(localMatches);
      } else {
        renderAddressSuggestions([], "Sin conexión con OpenStreetMap. Prueba un nodo o fija un punto en el mapa.");
      }
    } finally {
      if (spinner) spinner.hidden = true;
    }
  }, 360);
}

function initMadridMap() {
  if (typeof L === "undefined" || madridMap || !$("#madridMap")) return;
  const ref = getActiveReferencePoint();
  madridMap = L.map("madridMap", {
    center: ref.latlng,
    zoom: 12,
    minZoom: 9,
    maxZoom: 18,
    zoomControl: false,
    maxBounds: [[39.85, -4.60], [41.15, -3.00]],
    maxBoundsViscosity: 0.8
  });

  const primaryTiles = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: "&copy; Esri, OpenStreetMap"
  }).addTo(madridMap);

  let switchedFallback = false;
  primaryTiles.on("tileerror", () => {
    if (switchedFallback) return;
    switchedFallback = true;
    madridMap.removeLayer(primaryTiles);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(madridMap);
  });

  metroLayerGroup = L.layerGroup().addTo(madridMap);
  cercaniasLayerGroup = L.layerGroup().addTo(madridMap);
  listingMarkersLayer = L.layerGroup().addTo(madridMap);

  madridMap.on("click", (e) => {
    if (!isPickingMapPoint) return;
    setCustomReferencePoint([e.latlng.lat, e.latlng.lng]);
  });

  madridMap.on("contextmenu", (e) => {
    setCustomReferencePoint([e.latlng.lat, e.latlng.lng]);
  });
}

function getSelectedKmRadius() {
  const val = $("#proximity").value;
  return val.endsWith("km") ? parseFloat(val) : null;
}

function renderMetroLinesBar() {
  const bar = $("#metroLinesBar");
  const toggleBtn = $("#metroToggleBtn");
  const stateTag = $("#metroStateTag");
  const active = Boolean(state.showMetro);

  if (toggleBtn) {
    toggleBtn.classList.toggle("metro-active", active);
    toggleBtn.setAttribute("aria-pressed", String(active));
  }
  if (stateTag) stateTag.textContent = active ? "Activo" : "Oculto";

  bar.hidden = !active;
  if (!active) return;

  const pills = [
    `<button type="button" class="metro-line-pill ${state.activeMetroLine === "all" ? "active" : ""}" data-metro-line="all">Todas (1–11)</button>`,
    ...METRO_LINES.map((line) =>
      `<button type="button" class="metro-line-pill ${state.activeMetroLine === line.id ? "active" : ""}" data-metro-line="${line.id}"><i style="background:${line.color}"></i>${line.label}</button>`
    )
  ];
  bar.innerHTML = pills.join("");
  bar.querySelectorAll("[data-metro-line]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeMetroLine = btn.dataset.metroLine;
      saveState();
      renderMetroLayer();
    });
  });
}

function renderMetroLayer() {
  renderMetroLinesBar();
  if (!madridMap || !metroLayerGroup) return;
  metroLayerGroup.clearLayers();
  if (!state.showMetro) return;

  const linesToShow = state.activeMetroLine === "all"
    ? METRO_LINES
    : METRO_LINES.filter((l) => l.id === state.activeMetroLine);

  const stationLinesMap = new Map();
  linesToShow.forEach((line) => {
    const coords = line.stations.map((name) => METRO_STATIONS[name]).filter(Boolean);
    if (coords.length >= 2) {
      L.polyline(coords, {
        color: line.color,
        weight: 4,
        opacity: 0.85,
        lineJoin: "round"
      }).addTo(metroLayerGroup);
    }
    line.stations.forEach((name) => {
      if (!METRO_STATIONS[name]) return;
      if (!stationLinesMap.has(name)) stationLinesMap.set(name, []);
      const existing = stationLinesMap.get(name);
      if (!existing.some((x) => x.id === line.id)) existing.push(line);
    });
  });

  stationLinesMap.forEach((lines, name) => {
    const pos = METRO_STATIONS[name];
    const primaryColor = lines[0].color;
    const isInterchange = lines.length > 1;
    const icon = L.divIcon({
      className: "leaflet-div-icon",
      iconSize: isInterchange ? [17, 17] : [14, 14],
      iconAnchor: isInterchange ? [8.5, 8.5] : [7, 7],
      html: `<div class="metro-station-pin ${isInterchange ? "interchange" : ""}" style="background:${primaryColor}"></div>`
    });
    const badges = lines.map((l) => `<span style="background:${l.color}">${l.label}</span>`).join("");
    const marker = L.marker(pos, { icon, zIndexOffset: 200 }).addTo(metroLayerGroup);
    marker.bindTooltip(`🚇 ${name} · ${lines.map((l) => l.label).join(", ")}`, { direction: "top", offset: [0, -8] });
    marker.bindPopup(`<div class="metro-popup"><strong>🚇 Boca de Metro · ${name}</strong><div class="metro-popup-badges">${badges}</div></div>`);
  });
}

function renderCercaniasLinesBar() {
  const bar = $("#cercaniasLinesBar");
  const toggleBtn = $("#cercaniasToggleBtn");
  const stateTag = $("#cercaniasStateTag");
  const active = Boolean(state.showCercanias);

  if (toggleBtn) {
    toggleBtn.classList.toggle("cercanias-active", active);
    toggleBtn.setAttribute("aria-pressed", String(active));
  }
  if (stateTag) stateTag.textContent = active ? "Activo" : "Oculto";
  if (!bar) return;

  bar.hidden = !active;
  if (!active) return;

  const pills = [
    `<button type="button" class="metro-line-pill ${state.activeCercaniasLine === "all" ? "active" : ""}" data-cercanias-line="all">Todas (C-1 a C-10)</button>`,
    ...CERCANIAS_LINES.map((line) =>
      `<button type="button" class="metro-line-pill ${state.activeCercaniasLine === line.id ? "active" : ""}" data-cercanias-line="${line.id}"><i style="background:${line.color}"></i>${line.label}</button>`
    )
  ];
  bar.innerHTML = pills.join("");
  bar.querySelectorAll("[data-cercanias-line]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCercaniasLine = btn.dataset.cercaniasLine;
      saveState();
      renderCercaniasLayer();
    });
  });
}

function renderCercaniasLayer() {
  renderCercaniasLinesBar();
  if (!madridMap || !cercaniasLayerGroup) return;
  cercaniasLayerGroup.clearLayers();
  if (!state.showCercanias) return;

  const linesToShow = state.activeCercaniasLine === "all"
    ? CERCANIAS_LINES
    : CERCANIAS_LINES.filter((l) => l.id === state.activeCercaniasLine);

  const stationLinesMap = new Map();
  linesToShow.forEach((line) => {
    const coords = line.stations.map((name) => CERCANIAS_STATIONS[name]).filter(Boolean);
    if (coords.length >= 2) {
      L.polyline(coords, {
        color: "#ffffff",
        weight: 6.5,
        opacity: 0.72,
        lineJoin: "round"
      }).addTo(cercaniasLayerGroup);
      L.polyline(coords, {
        color: line.color,
        weight: 4,
        opacity: 0.92,
        dashArray: "9 4",
        lineJoin: "round"
      }).addTo(cercaniasLayerGroup);
    }
    line.stations.forEach((name) => {
      if (!CERCANIAS_STATIONS[name]) return;
      if (!stationLinesMap.has(name)) stationLinesMap.set(name, []);
      const existing = stationLinesMap.get(name);
      if (!existing.some((x) => x.id === line.id)) existing.push(line);
    });
  });

  stationLinesMap.forEach((lines, name) => {
    const pos = CERCANIAS_STATIONS[name];
    const primaryColor = lines.length > 1 ? "#d62828" : lines[0].color;
    const isInterchange = lines.length > 1;
    const icon = L.divIcon({
      className: "leaflet-div-icon",
      iconSize: isInterchange ? [19, 19] : [15, 15],
      iconAnchor: isInterchange ? [9.5, 9.5] : [7.5, 7.5],
      html: `<div class="cercanias-station-pin ${isInterchange ? "interchange" : ""}" style="background:${primaryColor}">C</div>`
    });
    const badges = lines.map((l) => {
      const darkStyle = l.id === "C-5" ? ";color:#1b221e" : "";
      return `<span style="background:${l.color}${darkStyle}">${l.label}</span>`;
    }).join("");
    const campusNote = CERCANIAS_CAMPUS_NOTES[name]
      ? `<div class="cercanias-popup-campus">🎓 ${CERCANIAS_CAMPUS_NOTES[name]}</div>`
      : "";
    const marker = L.marker(pos, { icon, zIndexOffset: 240 }).addTo(cercaniasLayerGroup);
    marker.bindTooltip(`🚆 ${name} · ${lines.map((l) => l.label).join(", ")}`, { direction: "top", offset: [0, -8] });
    marker.bindPopup(`<div class="metro-popup"><strong>🚆 Cercanías Renfe · ${name}</strong><div class="metro-popup-badges">${badges}</div>${campusNote}</div>`);
  });
}

function renderMadridMap(list) {
  syncReferencePointUI();
  renderMetroLayer();
  renderCercaniasLayer();
  if (!madridMap) return;

  const ref = getActiveReferencePoint();
  const radiusKm = getSelectedKmRadius();

  if (radiusCircle) {
    madridMap.removeLayer(radiusCircle);
    radiusCircle = null;
  }
  if (radiusKm) {
    radiusCircle = L.circle(ref.latlng, {
      radius: radiusKm * 1000,
      color: "#176b5a",
      weight: 2,
      dashArray: "6 5",
      fillColor: "#176b5a",
      fillOpacity: 0.08
    }).addTo(madridMap);
  }

  const pinIcon = L.divIcon({
    className: "leaflet-div-icon",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div class="university-marker ${ref.isCustom ? "custom-pin" : ""}" title="Arrastra para mover el punto de referencia"><span>${ref.isCustom ? "📍" : "🎓"}</span><small>${ref.short}</small></div>`
  });

  if (refPointMarker) {
    refPointMarker.setLatLng(ref.latlng);
    refPointMarker.setIcon(pinIcon);
  } else {
    refPointMarker = L.marker(ref.latlng, { icon: pinIcon, draggable: true, zIndexOffset: 500 }).addTo(madridMap);
    refPointMarker.on("dragend", (e) => {
      const pos = e.target.getLatLng();
      setCustomReferencePoint([pos.lat, pos.lng]);
    });
  }

  listingMarkersLayer.clearLayers();
  list.forEach((l) => {
    const distClass = l.proximity === "medium" ? "medium-dist" : l.proximity === "far" ? "far-dist" : "";
    const privClass = l.public ? "" : "private-marker";
    const icon = L.divIcon({
      className: "leaflet-div-icon",
      iconSize: [58, 28],
      iconAnchor: [29, 14],
      html: `<button type="button" class="price-marker ${distClass} ${privClass}" data-map-id="${l.id}">${l.price} €</button>`
    });
    const marker = L.marker(l.markers, { icon }).addTo(listingMarkersLayer);
    marker.on("mouseover", () => drawRouteToListing(l));
    marker.on("mouseout", () => drawRouteToListing(null));
    marker.on("click", () => {
      document.querySelectorAll(".price-marker").forEach((x) => x.classList.remove("selected"));
      const btn = marker.getElement()?.querySelector(".price-marker");
      if (btn) btn.classList.add("selected");
      drawRouteToListing(l);
      openDetail(l.id);
    });
  });
}

function fitMapToCurrentFilter() {
  if (!madridMap) return;
  if (radiusCircle) {
    madridMap.fitBounds(radiusCircle.getBounds(), { padding: [24, 24], maxZoom: 13 });
    return;
  }
  const ref = getActiveReferencePoint();
  madridMap.setView(ref.latlng, 12);
}

function proximityLabel(value) {
  if (value === "near") return '<span class="prox-dot near">● Cerca</span>';
  if (value === "medium") return '<span class="prox-dot medium">● Media</span>';
  return '<span class="prox-dot far">● Más lejos</span>';
}

function getFilteredListings() {
  const all = getAllListings();
  const favorites = new Set(state.favorites);
  if (currentView === "favorites") {
    return sortListings(all.filter((l) => favorites.has(l.id)));
  }

  const proximity = $("#proximity").value;
  const maxKm = proximity.endsWith("km") ? parseFloat(proximity) : null;
  const maxPrice = Number($("#budget").value);
  const availability = $("#filterAvailability")?.value || "all";
  const stay = $("#filterStay")?.value || "all";
  const checked = [...document.querySelectorAll("#filters input[value]:checked")].map((i) => i.value);

  const filtered = all.filter((l) => {
    if (maxKm !== null && l.distanceKm > maxKm) return false;
    if (maxKm === null && proximity !== "all" && l.proximity !== proximity) return false;
    if (l.price > maxPrice) return false;
    if (availability !== "all" && l.stayMeta.availabilityType !== availability) return false;
    if (stay === "semester" && !l.stayMeta.acceptsSemester) return false;
    if (stay === "full-year" && l.stayMeta.minStayMonths < 6) return false;
    if (checked.includes("shared") && !checked.includes("solo") && l.housingType !== "shared") return false;
    if (checked.includes("solo") && !checked.includes("shared") && l.housingType !== "solo") return false;
    if (checked.includes("verified") && !l.verified) return false;
    if (checked.includes("public") && !checked.includes("private") && !l.public) return false;
    if (checked.includes("private") && !checked.includes("public") && l.public) return false;
    if (checked.includes("bills") && !l.bills) return false;
    if (checked.includes("video") && !l.video) return false;
    return true;
  });

  return sortListings(filtered);
}

function sortListings(list) {
  const mode = $("#sortBy").value;
  const copy = [...list];
  if (mode === "price-asc") return copy.sort((a, b) => a.price - b.price);
  if (mode === "price-desc") return copy.sort((a, b) => b.price - a.price);
  if (mode === "commute") return copy.sort((a, b) => a.distanceKm - b.distanceKm);
  return copy.sort((a, b) => b.compatibility - a.compatibility);
}

function syncCompareIds(favList) {
  const validIds = new Set(favList.map((l) => l.id));
  if (!Array.isArray(state.compareIds)) {
    state.compareIds = favList.slice(0, Math.min(3, favList.length)).map((l) => l.id);
    return;
  }
  state.compareIds = state.compareIds.filter((id) => validIds.has(id)).slice(0, 3);
}

function toggleCompareListing(id) {
  const current = Array.isArray(state.compareIds) ? [...state.compareIds] : [];
  const idx = current.indexOf(id);
  if (idx >= 0) {
    current.splice(idx, 1);
    state.compareIds = current;
  } else {
    if (current.length >= 3) {
      showToast("Puedes comparar un máximo de 3 pisos a la vez");
      return;
    }
    state.compareIds = [...current, id];
  }
  saveState();
  render();
}

function renderFavoritesComparator(favList) {
  const panel = $("#comparePanel");
  if (!panel) return;
  if (currentView !== "favorites" || favList.length === 0) {
    panel.hidden = true;
    panel.innerHTML = "";
    return;
  }

  syncCompareIds(favList);
  panel.hidden = false;

  if (favList.length < 2) {
    panel.innerHTML = `
      <div class="compare-header">
        <div>
          <h3>⚖️ Comparador de favoritos</h3>
          <p>Compara 2 o 3 pisos lado a lado antes de decidir</p>
        </div>
      </div>
      <div class="compare-hint-box">
        <span>Guarda 1 o 2 pisos más con el corazón (♡) para comparar coste real, metro cercano, distancia, fianza y compatibilidad.</span>
        <button type="button" class="secondary-button" id="compareExploreBtn">Explorar pisos</button>
      </div>`;
    $("#compareExploreBtn")?.addEventListener("click", () => setView("search"));
    return;
  }

  const ref = getActiveReferencePoint();
  const selectedListings = state.compareIds
    .map((id) => favList.find((l) => l.id === id))
    .filter(Boolean);

  const selectorPills = favList.map((l) => {
    const active = state.compareIds.includes(l.id);
    const shortTitle = escapeHtml(l.title.length > 26 ? `${l.title.slice(0, 26)}…` : l.title);
    return `<button type="button" class="compare-pill ${active ? "selected" : ""}" data-compare-pill="${l.id}">${active ? "✓" : "+"} ${shortTitle} (${l.price} €)</button>`;
  }).join("");

  let bodyHtml = "";
  if (compareCollapsed) {
    bodyHtml = "";
  } else if (selectedListings.length < 2) {
    bodyHtml = `<div class="compare-hint-box"><span>Selecciona al menos 2 pisos arriba para ver la tabla comparativa.</span></div>`;
  } else {
    const costs = selectedListings.map((l) => getMonthlyCostInfo(l));
    const minTotalCost = Math.min(...costs.map((c) => c.totalMonthly));
    const minDist = Math.min(...selectedListings.map((l) => l.distanceKm));
    const maxCompat = Math.max(...selectedListings.map((l) => l.compatibility));

    const headerCols = selectedListings.map((l) => `
      <th>
        <div class="compare-col-head">
          <div class="compare-thumb" style="background-image:url('${l.images[0]}')">
            <button type="button" class="compare-remove" data-compare-remove="${l.id}" aria-label="Quitar del comparador">×</button>
          </div>
          <span class="compare-col-title">${escapeHtml(l.title)}</span>
          <span class="compare-col-sub">${escapeHtml(l.unlocked ? l.district : ZONE_LABELS[l.zone] || l.district)}</span>
        </div>
      </th>`).join("");

    const costCols = selectedListings.map((l, idx) => {
      const c = costs[idx];
      const best = c.totalMonthly === minTotalCost;
      return `<td class="${best ? "compare-best" : ""}">
        <strong>${c.totalMonthly} €/mes</strong><br>
        <small style="color:var(--muted)">${l.price} € ${l.bills ? "· gastos incl." : `+ ~${c.estimatedBills} € gastos`}</small>
        ${best ? '<br><span class="compare-best-tag">Mejor precio real</span>' : ""}
      </td>`;
    }).join("");

    const distCols = selectedListings.map((l) => {
      const best = l.distanceKm === minDist;
      return `<td class="${best ? "compare-best" : ""}">
        <strong>${l.distanceKm} km · ${l.commute} min</strong><br>
        ${proximityLabel(l.proximity)}
        ${best ? '<br><span class="compare-best-tag">Más cerca</span>' : ""}
      </td>`;
    }).join("");

    const transitCols = selectedListings.map((l) => {
      const t = l.primaryTransit;
      return `<td>
        <strong>${t.icon} ${escapeHtml(t.name)}</strong><br>
        <small style="color:var(--muted)">a ${t.walkMinutes} min a pie</small>
        <div class="transit-badges" style="margin-top:4px">${renderTransitBadges(t.lines)}</div>
      </td>`;
    }).join("");

    const stayCols = selectedListings.map((l) => `
      <td>
        <strong>${escapeHtml(l.stayMeta.availabilityLabel)}</strong><br>
        <small style="color:var(--muted)">Mín. ${escapeHtml(l.conditions?.minStay || `${l.stayMeta.minStayMonths} meses`)}</small>
      </td>`).join("");

    const depositCols = selectedListings.map((l) => {
      const fee = getBookingFee(l);
      return `<td>
        <strong>${escapeHtml(l.conditions?.deposit || "1 mes")}</strong><br>
        <small style="color:var(--muted)">Reserva: ${escapeHtml(fee.label)}</small>
      </td>`;
    }).join("");

    const compatCols = selectedListings.map((l) => {
      const best = l.compatibility === maxCompat;
      return `<td class="${best ? "compare-best" : ""}">
        <strong>${l.compatibility}% compatible</strong><br>
        <small style="color:var(--muted)">${l.housingType === "solo" ? "Sin compartir" : `${l.roommates} comp.`} · ${l.verified ? "✓ Verificado" : "Sin verificar"}</small>
        ${best ? '<br><span class="compare-best-tag">Mejor match</span>' : ""}
      </td>`;
    }).join("");

    const actionCols = selectedListings.map((l) => `
      <td>
        <div class="compare-actions-cell">
          <button type="button" class="secondary-button" data-compare-detail="${l.id}">Ver ficha</button>
          <button type="button" class="primary-button" style="width:auto;height:auto" data-compare-chat="${l.id}">Chatear</button>
        </div>
      </td>`).join("");

    bodyHtml = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Criterio</th>
              ${headerCols}
            </tr>
          </thead>
          <tbody>
            <tr><th>Coste real / mes</th>${costCols}</tr>
            <tr><th>Distancia (${escapeHtml(ref.short)})</th>${distCols}</tr>
            <tr><th>Metro / Tren</th>${transitCols}</tr>
            <tr><th>Entrada / Estancia</th>${stayCols}</tr>
            <tr><th>Fianza y comisión</th>${depositCols}</tr>
            <tr><th>Compatibilidad</th>${compatCols}</tr>
            <tr><th>Acción</th>${actionCols}</tr>
          </tbody>
        </table>
      </div>`;
  }

  panel.innerHTML = `
    <div class="compare-header">
      <div>
        <h3>⚖️ Comparador rápido (${selectedListings.length}/3 seleccionados)</h3>
        <p>Coste real mensual, distancia desde ${escapeHtml(ref.short)}, transporte cercano, fianza y compatibilidad</p>
      </div>
      <button type="button" class="secondary-button" id="toggleCompareCollapse">${compareCollapsed ? "Mostrar tabla" : "Ocultar tabla"}</button>
    </div>
    <div class="compare-selector">${selectorPills}</div>
    ${bodyHtml}`;

  $("#toggleCompareCollapse")?.addEventListener("click", () => {
    compareCollapsed = !compareCollapsed;
    renderFavoritesComparator(favList);
  });
  panel.querySelectorAll("[data-compare-pill]").forEach((btn) => btn.addEventListener("click", () => {
    toggleCompareListing(Number(btn.dataset.comparePill));
  }));
  panel.querySelectorAll("[data-compare-remove]").forEach((btn) => btn.addEventListener("click", () => {
    toggleCompareListing(Number(btn.dataset.compareRemove));
  }));
  panel.querySelectorAll("[data-compare-detail]").forEach((btn) => btn.addEventListener("click", () => {
    openDetail(Number(btn.dataset.compareDetail));
  }));
  panel.querySelectorAll("[data-compare-chat]").forEach((btn) => btn.addEventListener("click", () => {
    openThread(Number(btn.dataset.compareChat));
  }));
}

function listingCard(listing) {
  const fav = state.favorites.includes(listing.id);
  const inCompare = (state.compareIds || []).includes(listing.id);
  const photoCount = (listing.images || [listing.image]).length;
  const cost = getMonthlyCostInfo(listing);
  const t = listing.primaryTransit;
  const transitMarkup = t
    ? `<div class="card-transit-row">
        <span class="card-transit-text">${t.icon} ${escapeHtml(t.name)} a ${t.walkMinutes} min</span>
        <span class="transit-badges">${renderTransitBadges(t.lines)}</span>
      </div>`
    : "";
  const matesMarkup = listing.housingType === "solo"
    ? `<div class="card-mates-strip"><small>✦ Vivienda individual · ${escapeHtml(listing.stayMeta.availabilityLabel)} · <span style="white-space:nowrap">mín. ${listing.stayMeta.minStayMonths} m</span></small></div>`
    : `<div class="card-mates-strip">
        <div class="mate-mini-avatars">${(listing.mates || []).slice(0, 3).map((m) => `<span>${escapeHtml(m.initials)}</span>`).join("")}</div>
        <small>${listing.roommates} comp. · ${escapeHtml(listing.stayMeta.availabilityLabel)} · <span style="white-space:nowrap">mín. ${listing.stayMeta.minStayMonths} m</span></small>
      </div>`;
  const compareBtnMarkup = currentView === "favorites"
    ? `<button type="button" class="card-compare-toggle ${inCompare ? "selected" : ""}" data-compare-toggle="${listing.id}">${inCompare ? "✓ En comparador" : "+ Añadir al comparador"}</button>`
    : "";

  return `<article class="card" data-id="${listing.id}">
    <div class="card-image" style="background-image:url('${listing.images[0]}')">
      <div class="badge-row">
        ${listing.sponsored ? '<span class="badge sponsored">Patrocinado</span>' : ""}
        ${listing.pro ? '<span class="badge pro">★ Host Pro</span>' : ""}
        ${listing.verified ? '<span class="badge">✓ Verificado</span>' : ""}
        ${listing.public ? '<span class="badge">Público</span>' : '<span class="badge private">🔒 Privado</span>'}
        ${listing.housingType === "solo" ? '<span class="badge solo">Sin compartir</span>' : ""}
        ${listing.video ? '<span class="badge video">▶ Vídeo</span>' : ""}
        ${listing.isMine ? '<span class="badge mine">Tu anuncio</span>' : ""}
      </div>
      <span class="card-photo-cta">${listing.unlocked ? `Abrir para ver ${photoCount} fotos` : "Abrir para solicitar acceso"}</span>
      <button type="button" class="favorite ${fav ? "active" : ""}" data-favorite="${listing.id}" aria-label="Guardar piso">
        <svg viewBox="0 0 24 24"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>
      </button>
    </div>
    <div class="card-body">
      <div class="card-title-row"><h3>${escapeHtml(listing.title)}</h3><div class="price">${listing.price} €<small>/mes</small></div></div>
      <p class="location">${escapeHtml(listing.unlocked ? listing.district : `${ZONE_LABELS[listing.zone] || listing.district} (zona aprox.)`)}</p>
      <p class="card-cost-note">${cost.summaryLabel}</p>
      ${transitMarkup}
      ${matesMarkup}
      <div class="card-meta">
        <div class="commute"><svg viewBox="0 0 24 24"><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 15V7h14v8M8 7l2-4h4l2 4"/></svg>${listing.distanceKm} km · ${listing.commute} min · ${proximityLabel(listing.proximity)}</div>
        <button type="button" class="compatibility" data-detail="${listing.id}" aria-label="Ver detalles"><span>${listing.compatibility}%</span> compatible</button>
      </div>
      ${compareBtnMarkup}
    </div>
  </article>`;
}

function partnerAdMarkup() {
  return `<aside class="partner-ad-card" aria-label="Publicidad">
    <div class="partner-ad-copy">
      <span class="partner-ad-tag">${PARTNER_AD.tag}</span>
      <h3>${PARTNER_AD.title}</h3>
      <p>${PARTNER_AD.description}</p>
    </div>
    <button type="button" class="secondary-button partner-ad-btn" id="partnerAdBtn">${PARTNER_AD.cta}</button>
  </aside>`;
}

function syncQuickPills() {
  const checked = new Set([...document.querySelectorAll("#filters input[value]:checked")].map((i) => i.value));
  const maxPrice = Number($("#budget").value);
  const avail = $("#filterAvailability")?.value || "all";
  const stay = $("#filterStay")?.value || "all";
  const noneActive = checked.size === 0 && maxPrice === 1200 && avail === "all" && stay === "all";
  document.querySelectorAll("[data-quick-filter]").forEach((btn) => {
    const key = btn.dataset.quickFilter;
    let isActive = false;
    if (key === "all") isActive = noneActive;
    else if (key === "budget480") isActive = maxPrice <= 480;
    else if (key === "avail-now") isActive = avail === "now";
    else if (key === "stay-semester") isActive = stay === "semester";
    else isActive = checked.has(key);
    btn.classList.toggle("active", isActive);
  });
}

function render() {
  const list = getFilteredListings();
  const ref = getActiveReferencePoint();
  const radiusKm = getSelectedKmRadius();
  syncQuickPills();

  if (currentView === "favorites") {
    syncCompareIds(list);
  }
  renderFavoritesComparator(list);

  const cards = list.map(listingCard);
  if (currentView === "search" && cards.length >= 2) {
    const insertAt = Math.min(4, cards.length);
    cards.splice(insertAt, 0, partnerAdMarkup());
  }
  grid.innerHTML = cards.join("");
  if (currentView === "favorites") {
    $("#resultsTitle").textContent = "Tus pisos favoritos";
    $("#resultsCount").textContent = `${list.length} guardados · distancias desde ${ref.short}`;
    $("#emptyTitle").textContent = "Aún no tienes favoritos";
    $("#emptyDesc").textContent = "Pulsa el corazón en cualquier piso para guardarlo y compararlo aquí.";
  } else {
    const radiusLabel = radiusKm ? ` (≤ ${radiusKm} km)` : "";
    $("#resultsTitle").textContent = `Opciones desde ${ref.short}${radiusLabel}`;
    const publicCount = list.filter((l) => l.public).length;
    const soloCount = list.filter((l) => l.housingType === "solo").length;
    $("#resultsCount").textContent = `${list.length} resultados · ${publicCount} públicos · ${soloCount} sin compartir`;
    $("#emptyTitle").textContent = "No encontramos coincidencias";
    $("#emptyDesc").textContent = "Prueba otro rango de distancia en km, mueve el punto en el mapa o limpia los filtros.";
  }

  $("#emptyState").hidden = list.length !== 0;
  $("#favoriteCount").textContent = state.favorites.length;

  const extraSelects = ($("#filterAvailability")?.value !== "all" ? 1 : 0) + ($("#filterStay")?.value !== "all" ? 1 : 0);
  const checkedCount = document.querySelectorAll("#filters input[value]:checked").length + extraSelects;
  $("#activeFilterCount").textContent = checkedCount;
  $("#activeFilterCount").hidden = checkedCount === 0;
  $("#clearFilters").hidden = checkedCount === 0;

  renderMadridMap(list);
  updateUnreadBadge();
  updateProfileAppearance();
  bindCardAndMapActions();
}

function drawRouteToListing(listing) {
  if (routePolyline && madridMap) {
    madridMap.removeLayer(routePolyline);
    routePolyline = null;
  }
  if (!listing) {
    $("#mapTooltip").hidden = true;
    return;
  }
  const ref = getActiveReferencePoint();
  if (madridMap) {
    routePolyline = L.polyline([ref.latlng, listing.markers], {
      color: "#ed9a62",
      weight: 3,
      dashArray: "6 5",
      opacity: 0.9
    }).addTo(madridMap);
  }
  const tooltip = $("#mapTooltip");
  const t = listing.primaryTransit;
  const transitLine = t ? `<br>${t.icon} ${escapeHtml(t.name)} (${t.walkMinutes} min · ${t.lines.map((x) => x.label).join(", ")})` : "";
  tooltip.innerHTML = `<strong>${escapeHtml(listing.title)}</strong><br>${listing.distanceKm} km (${listing.commute} min) desde ${escapeHtml(ref.short)} · ${listing.price} €/mes · ${listing.compatibility}% compatible${transitLine}`;
  tooltip.hidden = false;
}

function bindCardAndMapActions() {
  const partnerBtn = $("#partnerAdBtn");
  if (partnerBtn) {
    partnerBtn.addEventListener("click", () => showToast(PARTNER_AD.toast));
  }

  document.querySelectorAll("[data-favorite]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const id = Number(b.dataset.favorite);
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      if (Array.isArray(state.compareIds)) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
      }
      showToast("Quitado de favoritos");
    } else {
      state.favorites.push(id);
      if (Array.isArray(state.compareIds) && state.compareIds.length < 3 && !state.compareIds.includes(id)) {
        state.compareIds.push(id);
      }
      showToast("Guardado en favoritos");
    }
    saveState();
    render();
  }));

  document.querySelectorAll("[data-compare-toggle]").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleCompareListing(Number(btn.dataset.compareToggle));
  }));

  document.querySelectorAll(".card").forEach((c) => {
    const id = Number(c.dataset.id);
    c.addEventListener("click", () => openDetail(id));
    c.addEventListener("mouseenter", () => {
      const listing = getAllListings().find((x) => x.id === id);
      drawRouteToListing(listing);
    });
    c.addEventListener("mouseleave", () => drawRouteToListing(null));
  });
}

/* Detail Modal: Gallery, Video, Private Gate, Mates, Reviews */
function stopVideoTour() {
  clearInterval(videoTimer);
  videoPlaying = false;
}

function renderGallery(listing) {
  const images = listing.images && listing.images.length ? listing.images : [listing.image];
  if (activePhotoIndex >= images.length) activePhotoIndex = 0;

  $("#detailGallery").hidden = false;
  $("#detailVideoStage").hidden = true;
  stopVideoTour();

  $("#detailGallery").style.backgroundImage = `url('${images[activePhotoIndex]}')`;
  $("#galleryThumbs").innerHTML = images.map((img, i) =>
    `<button type="button" class="gallery-thumb ${i === activePhotoIndex ? "active" : ""}" style="background-image:url('${img}')" data-thumb="${i}" aria-label="Foto ${i + 1}"></button>`
  ).join("");

  document.querySelectorAll("[data-thumb]").forEach((btn) => btn.addEventListener("click", () => {
    activePhotoIndex = Number(btn.dataset.thumb);
    renderGallery(listing);
  }));

  const videoBtn = $("#videoToggle");
  videoBtn.hidden = !listing.video;
}

function startVideoTour(listing) {
  const images = listing.images && listing.images.length ? listing.images : [listing.image];
  const captions = [
    "Recorrido 1/3 · Habitación principal y luz natural",
    "Recorrido 2/3 · Zonas comunes y cocina equipada",
    "Recorrido 3/3 · Entorno y conexión al campus"
  ];
  $("#detailGallery").hidden = true;
  $("#detailVideoStage").hidden = false;

  videoStep = 0;
  videoPlaying = true;
  const updateScene = () => {
    const idx = videoStep % images.length;
    $("#videoScene").style.backgroundImage = `url('${images[idx]}')`;
    $("#videoCaption").textContent = captions[idx % captions.length];
    $("#videoProgressFill").style.width = `${Math.round(((idx + 1) / images.length) * 100)}%`;
  };
  updateScene();
  clearInterval(videoTimer);
  videoTimer = setInterval(() => {
    if (!videoPlaying) return;
    videoStep += 1;
    updateScene();
  }, 2800);
  $("#videoPlayBtn").textContent = "⏸ Pausar tour";
}

function openDetail(id) {
  const listing = getAllListings().find((l) => l.id === id);
  if (!listing) return;
  activeDetailId = id;
  activePhotoIndex = 0;
  renderGallery(listing);

  const ref = getActiveReferencePoint();
  $("#detailVisibility").textContent = listing.public
    ? `Publicación pública · ${listing.housingType === "solo" ? "Vivienda individual (sin compartir)" : "Piso compartido"}`
    : "🔒 Publicación privada · acceso por invitación";
  $("#detailPrice").textContent = `${listing.price} €/mes`;
  $("#detailTitle").textContent = listing.title;
  $("#detailLocation").textContent = `${listing.unlocked ? listing.district : ZONE_LABELS[listing.zone] + " (dirección protegida)"} · a ${listing.distanceKm} km (${listing.commute} min) de ${ref.label}`;

  const transitItems = [];
  if (listing.nearestMetro && (listing.nearestMetro.distanceKm <= 3 || listing.nearestMetro.distanceKm <= listing.nearestCercanias.distanceKm)) {
    const m = listing.nearestMetro;
    transitItems.push(`<div class="detail-transit-item"><span>🚇 Metro ${escapeHtml(m.name)} a ${m.walkMinutes} min</span><span class="transit-badges">${renderTransitBadges(m.lines)}</span></div>`);
  }
  if (listing.nearestCercanias && (listing.nearestCercanias.distanceKm <= 2.8 || listing.nearestMetro.distanceKm > 1.8)) {
    const c = listing.nearestCercanias;
    transitItems.push(`<div class="detail-transit-item cercanias"><span>🚆 Cercanías ${escapeHtml(c.name)} a ${c.walkMinutes} min</span><span class="transit-badges">${renderTransitBadges(c.lines)}</span></div>`);
  }
  const detailTransitEl = $("#detailTransit");
  if (detailTransitEl) {
    detailTransitEl.innerHTML = transitItems.join("");
    detailTransitEl.hidden = transitItems.length === 0;
  }

  $("#detailDescription").textContent = listing.unlocked
    ? listing.description
    : "La descripción completa, las fotos interiores detalladas y los perfiles de compañeros se desbloquean al validar tu invitación o tras la aceptación del host.";

  const specs = listing.specs || { size: "13 m²", bed: "Estándar", floor: "3ª planta", available: "Disponible ya" };
  $("#detailSpecs").innerHTML = [specs.size, specs.bed, specs.floor, specs.available]
    .map((s) => `<span>${s}</span>`).join("");

  const cond = listing.conditions || { deposit: "1 mes", minStay: "5 meses", contract: "Contrato verificado", rules: listing.bills ? "Gastos incluidos" : "Gastos aparte" };
  const cost = getMonthlyCostInfo(listing);
  const fee = getBookingFee(listing);
  $("#detailConditions").innerHTML = `
    <div><strong>Fianza</strong><span>${cond.deposit}</span></div>
    <div><strong>Estancia mínima</strong><span>${cond.minStay}</span></div>
    <div><strong>Seguridad / Contrato</strong><span>${cond.contract}</span></div>
    <div><strong>Coste real / mes</strong><span>${cost.totalMonthly} €/mes (${listing.bills ? "todo incl." : "con gastos est."})</span></div>
    <div><strong>Comisión reserva</strong><span>${fee.label}</span></div>
    <div><strong>Condiciones</strong><span>${cond.rules}</span></div>`;

  $("#detailAmenities").innerHTML = `<div class="amenities">
    <span>${listing.compatibility}% compatibilidad</span>
    <span>${listing.bills ? "Gastos incluidos" : "Gastos aparte"}</span>
    ${(listing.amenities || []).map((a) => `<span>${a}</span>`).join("")}
  </div>`;

  $("#privateGate").hidden = listing.unlocked;
  $("#inviteCodeInput").value = "";

  $("#hostAvatar").textContent = listing.host.initials;
  $("#hostName").textContent = listing.host.name + (listing.pro ? " · ★ Pro" : "");
  $("#hostStatus").textContent = listing.host.status;
  $("#hostActivity").textContent = listing.host.activity || "Cuenta verificada con carné universitario";
  $("#hostResponse").textContent = listing.host.response;
  $("#hostRating").textContent = listing.host.rating === "Nuevo" ? "Nuevo" : `${listing.host.rating} ★`;

  const isFav = state.favorites.includes(listing.id);
  $("#toggleFavDetail").textContent = isFav ? "♥ Guardado en favoritos" : "♡ Guardar en favoritos";
  $("#deleteListingBtn").hidden = !listing.isMine;

  $("#mateProfileCard").hidden = true;
  if (!listing.unlocked) {
    $("#roommatesSection").hidden = true;
    $("#reviewsSection").hidden = true;
  } else {
    $("#roommatesSection").hidden = false;
    $("#reviewsSection").hidden = false;

    if (listing.housingType === "solo") {
      $("#roommateList").innerHTML = `<div class="mate-profile-card" style="margin-top:0"><strong>Vivienda sin compartir</strong><p style="margin:4px 0 0;color:#596760">Tendrás el apartamento completo para ti, con total privacidad e independencia.</p></div>`;
    } else {
      $("#roommateList").innerHTML = `<div class="roommate-list">${(listing.mates || []).map((m, idx) =>
        `<button type="button" class="roommate" data-mate-idx="${idx}"><span>${m.initials}</span><b>${m.name}</b><small>${m.info}</small></button>`
      ).join("")}</div>`;

      document.querySelectorAll("[data-mate-idx]").forEach((btn) => btn.addEventListener("click", () => {
        document.querySelectorAll("[data-mate-idx]").forEach((x) => x.classList.remove("active"));
        btn.classList.add("active");
        const mate = listing.mates[Number(btn.dataset.mateIdx)];
        const reasons = getCompatibilityReasons(listing);
        const card = $("#mateProfileCard");
        card.innerHTML = `
          <div class="mate-profile-top">
            <strong>${mate.name}${mate.age ? `, ${mate.age} años` : ""} · ${mate.info}</strong>
            <span class="badge">✓ ${listing.compatibility}% match</span>
          </div>
          <p style="margin:0;color:#4a5852">${mate.bio || "Estudiante verificado en Roomie."}</p>
          <div class="mate-compat-chips">${reasons.map((r) => `<span>${r}</span>`).join("")}</div>
          <div class="mate-tags">${(mate.tags || ["Ordenado", "Respetuoso"]).map((t) => `<span>${t}</span>`).join("")}</div>
          <div class="mate-actions"><button type="button" class="text-link-btn" id="askAboutMateBtn">Preguntar sobre convivencia →</button></div>`;
        card.hidden = false;
        $("#askAboutMateBtn").addEventListener("click", () => {
          closeModal($("#detailBackdrop"));
          openThread(listing.id);
          sendChatMessage(`Hola ${listing.host.name}, me gustaría saber qué tal es la convivencia con ${mate.name}.`);
        });
      }));
    }

    $("#reviewForm").hidden = true;
    $("#reviewCount").textContent = `(${listing.reviews.length})`;
    $("#reviewList").innerHTML = listing.reviews.length
      ? listing.reviews.map((r) => `<div class="review-item"><div class="review-head"><strong>${r.rating} ★ · ${r.name}</strong><span>${r.stay || "Estancia verificada"}</span></div><p>${r.text}</p></div>`).join("")
      : `<p style="color:#718078;font-size:12px">Todavía no hay reseñas. ¡Sé el primero en compartir tu experiencia!</p>`;
  }

  $("#detailBackdrop").hidden = false;
}

/* Chat & Inbox */
function updateUnreadBadge() {
  const unreadTotal = Object.values(state.threads).reduce((sum, t) => sum + (t.unread || 0), 0);
  const badge = $("#unreadCount");
  badge.textContent = unreadTotal;
  badge.hidden = unreadTotal === 0;
}

function openInbox() {
  activeThreadId = null;
  $("#chatBackBtn").hidden = true;
  $("#chatThread").hidden = true;
  $("#chatInbox").hidden = false;
  $("#chatAvatar").textContent = "✉";
  $("#chatTitle").textContent = "Tus mensajes";
  $("#chatSubtitle").innerHTML = "Actividad y tiempos de respuesta en tiempo real";

  const entries = Object.entries(state.threads);
  $("#chatInbox").innerHTML = entries.map(([id, t]) => {
    const last = t.messages[t.messages.length - 1] || { text: "Inicia la conversación", time: "" };
    return `<button type="button" class="inbox-item" data-thread-id="${id}">
      <span class="mini-avatar">${t.host.initials}</span>
      <div class="inbox-meta">
        <div class="inbox-top"><strong>${t.host.name}</strong><small>Responde en ${t.host.response}</small></div>
        <div class="inbox-listing">${t.listingTitle}</div>
        <div class="inbox-last">${last.sender === "sent" ? "Tú: " : ""}${last.text}</div>
      </div>
      ${t.unread ? '<span class="inbox-unread" aria-label="Sin leer"></span>' : ""}
    </button>`;
  }).join("");

  document.querySelectorAll("[data-thread-id]").forEach((btn) => btn.addEventListener("click", () => {
    openThread(Number(btn.dataset.threadId));
  }));

  $("#chatBackdrop").hidden = false;
}

function openThread(listingId) {
  const listing = getAllListings().find((l) => l.id === listingId);
  if (!state.threads[listingId] && listing) {
    state.threads[listingId] = {
      listingId,
      host: listing.host,
      listingTitle: listing.title,
      unread: 0,
      messages: [
        { sender: "received", text: `¡Hola! Soy ${listing.host.name}. ¿Qué te gustaría saber sobre "${listing.title}"?`, time: "Ahora" }
      ]
    };
  }
  const thread = state.threads[listingId];
  if (!thread) return;

  activeThreadId = listingId;
  thread.unread = 0;
  saveState();
  updateUnreadBadge();

  $("#chatBackBtn").hidden = false;
  $("#chatInbox").hidden = true;
  $("#chatThread").hidden = false;

  $("#chatAvatar").textContent = thread.host.initials;
  $("#chatTitle").textContent = thread.host.name;
  const dotClass = thread.host.online ? "" : "away";
  $("#chatSubtitle").innerHTML = `<i class="${dotClass}"></i> ${thread.host.status} · responde en ${thread.host.response}`;

  $("#chatContextBar").innerHTML = `<span>Sobre: <strong>${thread.listingTitle}</strong></span><button type="button" class="text-link-btn" id="openFromChat">Ver piso</button>`;
  $("#openFromChat").addEventListener("click", () => {
    closeModal($("#chatBackdrop"));
    openDetail(listingId);
  });

  renderThreadMessages(thread);
  $("#chatBackdrop").hidden = false;
  $("#chatInput").focus();
}

function renderThreadMessages(thread) {
  const container = $("#chatMessages");
  container.innerHTML = thread.messages.map((m) =>
    `<div class="message ${m.sender}">${m.text}</div><span class="chat-time">${m.time}</span>`
  ).join("");
  container.scrollTop = container.scrollHeight;
}

function sendChatMessage(text) {
  if (!activeThreadId || !text.trim()) return;
  const thread = state.threads[activeThreadId];
  const listing = getAllListings().find((l) => l.id === activeThreadId);
  const now = new Date();
  const timeStr = `Hoy, ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  thread.messages.push({ sender: "sent", text: text.trim(), time: timeStr });
  saveState();
  renderThreadMessages(thread);

  const typingEl = document.createElement("div");
  typingEl.className = "message typing";
  typingEl.textContent = `${thread.host.name} está escribiendo...`;
  $("#chatMessages").append(typingEl);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;

  setTimeout(() => {
    typingEl.remove();
    const lower = text.toLowerCase();
    let reply = `¡Perfecto! Podemos agendar una visita esta semana o hacer videollamada para enseñarte el piso.`;
    if (lower.includes("disponible") || lower.includes("libre")) {
      reply = `Sí, sigue disponible (${listing ? listing.specs.available.toLowerCase() : "disponible ya"}). ¿Cuándo te vendría bien verla?`;
    } else if (lower.includes("gasto") || lower.includes("fianza") || lower.includes("contrato")) {
      reply = listing && listing.bills
        ? `Los gastos de agua, luz y fibra 1Gb están incluidos en los ${listing.price} €/mes, con contrato legal sin comisiones.`
        : `El alquiler es de ${listing ? listing.price : ""} €/mes y los gastos se reparten aparte (aprox. 40-45 €/mes). Todo por contrato.`;
    } else if (lower.includes("compañero") || lower.includes("ambiente")) {
      reply = listing && listing.housingType === "solo"
        ? `Es una vivienda individual sin compartir, así que tendrás total privacidad.`
        : `El ambiente es muy bueno y tranquilo para estudiar; si quieres te presento a los compañeros en la visita.`;
    } else if (state.profile.anonymousMode) {
      reply = `Recibido. Veo que tienes activado el modo discreto sin compartir datos; podemos hablar por aquí con total privacidad.`;
    }
    thread.messages.push({ sender: "received", text: reply, time: "Justo ahora" });
    saveState();
    if (activeThreadId === thread.listingId && !$("#chatBackdrop").hidden) {
      renderThreadMessages(thread);
    }
  }, 850);
}

/* Profile & Privacy */
function updateProfileAppearance() {
  const p = state.profile;
  const anon = p.anonymousMode;
  const headerAvatar = $("#profileButton");
  const previewAvatar = $("#profilePreviewAvatar");
  const initials = anon || !p.photo ? "••" : p.initials;

  headerAvatar.textContent = initials;
  headerAvatar.classList.toggle("discreet", anon || !p.photo);
  previewAvatar.textContent = initials;
  previewAvatar.classList.toggle("discreet", anon || !p.photo);

  $("#profilePreviewName").textContent = anon ? "Estudiante anónimo/a" : p.name;
  $("#profilePreviewSub").textContent = anon
    ? "Modo discreto activo · no compartes datos personales"
    : p.university ? p.universityLabel : "Universidad oculta por privacidad";
}

function syncProfileForm() {
  const f = $("#profileForm");
  f.anonymousMode.checked = state.profile.anonymousMode;
  f.photo.checked = state.profile.photo;
  f.university.checked = state.profile.university;
  f.contact.checked = state.profile.contact;
  f.schedule.value = state.profile.schedule;
  f.cleanliness.value = state.profile.cleanliness;
  f.vibe.value = state.profile.vibe;
  f.pets.value = state.profile.pets;
}

/* AI Assistant */
function appendAiMessage(html, isUser = false, actionIds = [], extraButtons = []) {
  const box = $("#aiMessages");
  const msg = document.createElement("div");
  msg.className = `ai-message ${isUser ? "user" : ""}`;
  msg.innerHTML = html;

  if (!isUser && (actionIds.length || extraButtons.length)) {
    const actions = document.createElement("div");
    actions.className = "ai-action-links";
    actionIds.forEach((id) => {
      const l = getAllListings().find((x) => x.id === id);
      if (!l) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `Ver ${l.title.split(" ").slice(0, 3).join(" ")} (${l.price} €)`;
      btn.addEventListener("click", () => openDetail(l.id));
      actions.append(btn);
    });
    extraButtons.forEach(({ label, onClick }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.addEventListener("click", onClick);
      actions.append(btn);
    });
    msg.append(actions);
  }

  box.append(msg);
  box.scrollTop = box.scrollHeight;
}

function applyQuickFilter(key) {
  const filterChecks = [...document.querySelectorAll("#filters input[value]")];
  if (key === "all") {
    resetAllFilters();
    return;
  }
  if (key === "budget480") {
    $("#budget").value = Number($("#budget").value) <= 480 ? "1200" : "480";
    setView("search");
    return;
  }
  if (key === "avail-now") {
    const sel = $("#filterAvailability");
    if (sel) sel.value = sel.value === "now" ? "all" : "now";
    setView("search");
    return;
  }
  if (key === "stay-semester") {
    const sel = $("#filterStay");
    if (sel) sel.value = sel.value === "semester" ? "all" : "semester";
    setView("search");
    return;
  }
  const target = filterChecks.find((i) => i.value === key);
  if (!target) return;
  target.checked = !target.checked;
  if (key === "shared" && target.checked) {
    const solo = filterChecks.find((i) => i.value === "solo");
    if (solo) solo.checked = false;
  } else if (key === "solo" && target.checked) {
    const shared = filterChecks.find((i) => i.value === "shared");
    if (shared) shared.checked = false;
  } else if (key === "public" && target.checked) {
    const priv = filterChecks.find((i) => i.value === "private");
    if (priv) priv.checked = false;
  } else if (key === "private" && target.checked) {
    const pub = filterChecks.find((i) => i.value === "public");
    if (pub) pub.checked = false;
  }
  setView("search");
}

function handleAiQuery(query) {
  const q = query.toLowerCase();
  const uni = getSelectedUniversity();
  const all = getAllListings();

  appendAiMessage(query, true);

  if (q.includes("erasmus") || q.includes("cuatrimestre") || q.includes("semestre") || q.includes("corto") || q.includes("4 meses") || q.includes("5 meses")) {
    const erasmusList = all.filter((l) => l.stayMeta.acceptsSemester).sort((a, b) => a.commute - b.commute);
    appendAiMessage(
      `Encontré <b>${erasmusList.length} pisos aptos para Erasmus / cuatrimestre (4–5 meses)</b>. Destacan <b>${erasmusList[0].title}</b> (${erasmusList[0].price} €/mes · ${erasmusList[0].primaryTransit.icon} ${erasmusList[0].primaryTransit.name} a ${erasmusList[0].primaryTransit.walkMinutes} min).`,
      false,
      erasmusList.slice(0, 2).map((x) => x.id),
      [{ label: "Filtrar Erasmus (≤ 5 m)", onClick: () => { resetAllFilters(); $("#filterStay").value = "semester"; setView("search"); } }]
    );
    return;
  }

  if (q.includes("cercan") || q.includes("renfe") || q.includes("tren")) {
    const cercaniasNear = [...all].sort((a, b) => a.nearestCercanias.distanceKm - b.nearestCercanias.distanceKm).slice(0, 2);
    appendAiMessage(
      `Puedes activar la capa de <b>Cercanías Renfe (C-1 a C-10)</b> directamente en el mapa para campus como Getafe, Leganés, Móstoles, UAM Cantoblanco o Alcalá. Los pisos más cercanos a Cercanías son <b>${cercaniasNear[0].title}</b> (🚆 ${cercaniasNear[0].nearestCercanias.name} a ${cercaniasNear[0].nearestCercanias.walkMinutes} min).`,
      false,
      cercaniasNear.map((x) => x.id),
      [{ label: "Activar capa Cercanías", onClick: () => toggleCercaniasLayer(true) }]
    );
    return;
  }

  if (q.includes("metro")) {
    const metroNear = [...all].sort((a, b) => a.nearestMetro.distanceKm - b.nearestMetro.distanceKm).slice(0, 2);
    appendAiMessage(
      `Cada piso calcula automáticamente su <b>boca de Metro más próxima</b>. Los más pegados al Metro son <b>${metroNear[0].title}</b> (🚇 ${metroNear[0].nearestMetro.name} a ${metroNear[0].nearestMetro.walkMinutes} min) y <b>${metroNear[1].title}</b> (🚇 ${metroNear[1].nearestMetro.name} a ${metroNear[1].nearestMetro.walkMinutes} min).`,
      false,
      metroNear.map((x) => x.id),
      [{ label: "Mostrar Metro L1–L11", onClick: () => toggleMetroLayer(true) }]
    );
    return;
  }

  if (q.includes("septiembre") || q.includes("inmediat") || q.includes("disponible ya")) {
    const wantSept = q.includes("septiembre");
    const targetType = wantSept ? "september" : "now";
    const matches = all.filter((l) => l.stayMeta.availabilityType === targetType).sort((a, b) => a.commute - b.commute);
    appendAiMessage(
      `Hay <b>${matches.length} opciones ${wantSept ? "para septiembre / inicio de curso" : "disponibles ya"}</b>. La más cercana a ${uni.short} es <b>${matches[0].title}</b> (${matches[0].price} €/mes).`,
      false,
      matches.slice(0, 2).map((x) => x.id),
      [{ label: wantSept ? "Filtrar Septiembre" : "Filtrar Disponible ya", onClick: () => { resetAllFilters(); $("#filterAvailability").value = targetType; setView("search"); } }]
    );
    return;
  }

  if (q.includes("nuevo") || q.includes("perdido") || q.includes("llegar") || q.includes("guía") || q.includes("guia")) {
    const nearBest = [...all].sort((a, b) => a.commute - b.commute)[0];
    appendAiMessage(
      `<strong>Guía rápida al llegar a Madrid (${uni.short}):</strong><br>
      1. Frente a portales genéricos, aquí ves <b>tiempo real a ${uni.short}</b> y compañeros verificados.<br>
      2. Revisa el bloque <i>Coste real / mes</i> (gastos y fianza claros, sin sustos).<br>
      3. Para empezar rápido, mira <b>${nearBest.title}</b> (${nearBest.commute} min, ${nearBest.compatibility}% compatible).`,
      false,
      [nearBest.id],
      [{ label: "Configurar búsqueda guiada", onClick: () => $("#arrivalBackdrop").hidden = false }]
    );
    return;
  }

  if (q.includes("sin compartir") || q.includes("solo") || q.includes("estudio") || q.includes("individual")) {
    const solos = all.filter((l) => l.housingType === "solo").sort((a, b) => a.price - b.price);
    if (!solos.length) {
      appendAiMessage("Ahora mismo no hay estudios individuales disponibles en el catálogo.");
      return;
    }
    const top = solos[0];
    appendAiMessage(
      `Tenemos <b>${solos.length} opciones sin compartir</b>. La más económica es <b>${top.title}</b> por ${top.price} €/mes (${top.commute} min hasta ${uni.short}).`,
      false,
      solos.slice(0, 2).map((s) => s.id),
      [{ label: "Filtrar solo sin compartir", onClick: () => { resetAllFilters(); applyQuickFilter("solo"); } }]
    );
    return;
  }

  if (q.includes("compatib") || q.includes("match") || q.includes("encaja") || q.includes("compañero")) {
    const best = [...all].sort((a, b) => b.compatibility - a.compatibility).slice(0, 2);
    appendAiMessage(
      `Según tus hábitos en <i>Tu perfil</i>, tu mejor match para <b>${uni.short}</b> es <b>${best[0].title}</b> con un <b>${best[0].compatibility}% de compatibilidad</b> (${best[0].price} €/mes, ${best[0].commute} min).`,
      false,
      best.map((b) => b.id)
    );
    return;
  }

  if (q.includes("barato") || q.includes("econ") || q.includes("dinero") || q.includes("presupuesto") || q.includes("gasto")) {
    const withBills = q.includes("gasto") ? all.filter((l) => l.bills) : all;
    const cheap = [...(withBills.length ? withBills : all)].sort((a, b) => getMonthlyCostInfo(a).totalMonthly - getMonthlyCostInfo(b).totalMonthly).slice(0, 2);
    const cheapCost = getMonthlyCostInfo(cheap[0]);
    appendAiMessage(
      `La opción más ajustada de presupuesto real es <b>${cheap[0].title}</b>: <b>${cheap[0].price} €/mes</b> (${cheapCost.summaryLabel}, ${cheap[0].commute} min hasta ${uni.short}).`,
      false,
      cheap.map((c) => c.id),
      [{ label: "Aplicar ≤ 480 €/mes", onClick: () => { resetAllFilters(); $("#budget").value = "480"; setView("search"); } }]
    );
    return;
  }

  if (q.includes("privad") || q.includes("invit")) {
    const priv = all.filter((l) => !l.public);
    appendAiMessage(
      `Hay <b>${priv.length} publicaciones privadas</b>. Al abrirlas puedes solicitar acceso al host o usar el código demo <b>VALLEY24</b> para desbloquear fotos y compañeros.`,
      false,
      priv.slice(0, 2).map((p) => p.id),
      [{ label: "Ver solo privados", onClick: () => { resetAllFilters(); applyQuickFilter("private"); } }]
    );
    return;
  }

  const near = [...all].sort((a, b) => a.commute - b.commute).slice(0, 2);
  appendAiMessage(
    `Para <b>${uni.short}</b>, las opciones más rápidas en transporte son <b>${near[0].title}</b> (${near[0].commute} min · ${near[0].price} €) y <b>${near[1].title}</b> (${near[1].commute} min · ${near[1].price} €).`,
    false,
    near.map((n) => n.id)
  );
}

/* Helpers & Events */
function closeModal(el) {
  el.hidden = true;
  if (el.id === "detailBackdrop") stopVideoTour();
}

function showToast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => t.classList.remove("show"), 2400);
}

function setView(view) {
  if (view === "messages") {
    openInbox();
    return;
  }
  currentView = view;
  document.querySelectorAll(".nav-item, .dock-btn[data-view]").forEach((n) => {
    n.classList.toggle("active", n.dataset.view === view);
  });
  render();
}

/* Initialization & Listeners */
populateUniversities();
populateReferencePoints();
initMadridMap();
syncProfileForm();
render();
fitMapToCurrentFilter();

$("#brandHome").addEventListener("click", (e) => { e.preventDefault(); setView("search"); });
$("#searchButton").addEventListener("click", () => { setView("search"); fitMapToCurrentFilter(); });
$("#proximity").addEventListener("change", () => { setView("search"); fitMapToCurrentFilter(); });
$("#budget").addEventListener("change", () => { setView("search"); });
$("#sortBy").addEventListener("change", render);

$("#university").addEventListener("change", (e) => {
  state.university = e.target.value;
  saveState();
  render();
  if (!getActiveReferencePoint().isCustom) fitMapToCurrentFilter();
});

$("#refPointSelect").addEventListener("change", (e) => {
  const val = e.target.value;
  if (val === "pick-on-map") {
    syncReferencePointUI();
    setPickingMapPoint(true);
    $("#interactiveMap").scrollIntoView({ behavior: "smooth", block: "nearest" });
    showToast("Haz clic en cualquier punto del mapa de Madrid");
    return;
  }
  if (val === "university") {
    state.referencePoint = { mode: "university", presetId: "", label: "", latlng: null };
    setPickingMapPoint(false);
    if ($("#addressSearchInput")) $("#addressSearchInput").value = "";
  } else if (REFERENCE_PRESETS[val]) {
    state.referencePoint = { mode: "preset", presetId: val, label: REFERENCE_PRESETS[val].label, latlng: null };
    setPickingMapPoint(false);
    if ($("#addressSearchInput")) $("#addressSearchInput").value = "";
  }
  saveState();
  setView("search");
  fitMapToCurrentFilter();
});

const addressInput = $("#addressSearchInput");
if (addressInput) {
  addressInput.addEventListener("input", (e) => handleAddressInput(e.target.value));
  addressInput.addEventListener("focus", (e) => {
    if (e.target.value.trim().length >= 2) handleAddressInput(e.target.value);
  });
  addressInput.addEventListener("keydown", (e) => {
    const box = $("#addressSuggestions");
    if (!box || box.hidden || !addressResults.length) {
      if (e.key === "Enter" && addressInput.value.trim().length >= 2) {
        e.preventDefault();
        handleAddressInput(addressInput.value);
      }
      return;
    }
    const items = [...box.querySelectorAll(".address-suggestion-item")];
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex + 1) % items.length;
      items.forEach((el, i) => el.classList.toggle("active", i === activeSuggestionIndex));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex - 1 + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle("active", i === activeSuggestionIndex));
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectAddressSuggestion(activeSuggestionIndex >= 0 ? activeSuggestionIndex : 0);
    } else if (e.key === "Escape") {
      hideAddressSuggestions();
    }
  });
  addressInput.addEventListener("blur", () => {
    setTimeout(hideAddressSuggestions, 150);
  });
}

$("#pickMapPointBtn").addEventListener("click", () => {
  setPickingMapPoint(!isPickingMapPoint);
});

$("#resetMapPointBtn").addEventListener("click", () => {
  state.referencePoint = { mode: "university", presetId: "", label: "", latlng: null };
  if ($("#addressSearchInput")) $("#addressSearchInput").value = "";
  hideAddressSuggestions();
  saveState();
  setPickingMapPoint(false);
  setView("search");
  fitMapToCurrentFilter();
  showToast("Punto de referencia vuelto al campus");
});

function toggleMetroLayer(forceVal) {
  state.showMetro = typeof forceVal === "boolean" ? forceVal : !state.showMetro;
  saveState();
  renderMetroLayer();
  showToast(state.showMetro ? "Bocas y rutas de Metro (L1–L11) activadas" : "Capa de Metro oculta");
}

function toggleCercaniasLayer(forceVal) {
  state.showCercanias = typeof forceVal === "boolean" ? forceVal : !state.showCercanias;
  saveState();
  renderCercaniasLayer();
  showToast(state.showCercanias ? "Red de Cercanías Renfe (C-1 a C-10) activada" : "Capa de Cercanías oculta");
}

$("#metroToggleBtn").addEventListener("click", () => toggleMetroLayer());
$("#cercaniasToggleBtn")?.addEventListener("click", () => toggleCercaniasLayer());

document.querySelectorAll("[data-quick-filter]").forEach((btn) => btn.addEventListener("click", () => {
  applyQuickFilter(btn.dataset.quickFilter);
}));

$("#filterButton").addEventListener("click", () => $("#filters").classList.toggle("open"));
document.querySelectorAll("#filters input[value]").forEach((i) => i.addEventListener("change", () => {
  setView("search");
  render();
}));
$("#filterAvailability")?.addEventListener("change", () => setView("search"));
$("#filterStay")?.addEventListener("change", () => setView("search"));

function resetAllFilters() {
  $("#proximity").value = "all";
  $("#budget").value = "1200";
  if ($("#filterAvailability")) $("#filterAvailability").value = "all";
  if ($("#filterStay")) $("#filterStay").value = "all";
  document.querySelectorAll("#filters input[value]").forEach((i) => { i.checked = false; });
  setView("search");
  fitMapToCurrentFilter();
}
$("#clearFilters").addEventListener("click", resetAllFilters);
$("#resetEmptyButton").addEventListener("click", resetAllFilters);

/* Map Zoom */
$("#zoomIn").addEventListener("click", () => { if (madridMap) madridMap.zoomIn(); });
$("#zoomOut").addEventListener("click", () => { if (madridMap) madridMap.zoomOut(); });
$("#zoomReset").addEventListener("click", () => { fitMapToCurrentFilter(); });

/* Detail Modal Actions */
$("#closeDetail").addEventListener("click", () => closeModal($("#detailBackdrop")));
$("#detailBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#detailBackdrop")); });

$("#prevPhoto").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const total = listing.images.length;
  activePhotoIndex = (activePhotoIndex - 1 + total) % total;
  renderGallery(listing);
});
$("#nextPhoto").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const total = listing.images.length;
  activePhotoIndex = (activePhotoIndex + 1) % total;
  renderGallery(listing);
});

$("#videoToggle").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (listing) startVideoTour(listing);
});
$("#closeVideoBtn").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (listing) renderGallery(listing);
});
$("#videoPlayBtn").addEventListener("click", () => {
  videoPlaying = !videoPlaying;
  $("#videoPlayBtn").textContent = videoPlaying ? "⏸ Pausar tour" : "▶ Reanudar tour";
});

$("#inviteCodeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const entered = $("#inviteCodeInput").value.trim().toUpperCase();
  const expected = (listing.inviteCode || "VALLEY24").toUpperCase();
  if (entered === expected || entered === "VALLEY24") {
    if (!state.unlockedPrivateIds.includes(listing.id)) state.unlockedPrivateIds.push(listing.id);
    saveState();
    openDetail(listing.id);
    render();
    showToast("Publicación privada desbloqueada");
  } else {
    showToast("Código incorrecto (prueba: VALLEY24)");
  }
});

$("#requestAccessBtn").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  showToast(`Solicitud enviada a ${listing.host.name}. Acceso concedido.`);
  if (!state.unlockedPrivateIds.includes(listing.id)) state.unlockedPrivateIds.push(listing.id);
  saveState();
  openDetail(listing.id);
  render();
});

$("#contactHost").addEventListener("click", () => {
  const id = activeDetailId;
  closeModal($("#detailBackdrop"));
  openThread(id);
});

$("#reserveSafeBtn").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const fee = getBookingFee(listing);
  const deposit = listing.price;
  const total = listing.price + deposit + fee.amount;
  $("#reserveSummary").innerHTML = `
    <h4>${listing.title}</h4>
    <div class="reserve-breakdown">
      <div class="reserve-row"><span>1er mes de alquiler</span><strong>${listing.price} €</strong></div>
      <div class="reserve-row"><span>Fianza protegida (reembolsable)</span><strong>${deposit} €</strong></div>
      <div class="reserve-row"><span>Comisión Roomie</span><strong>${fee.label}</strong></div>
      <div class="reserve-row total"><span>Total protegido en depósito</span><span>${total} €</span></div>
    </div>
    <p class="reserve-shield">✓ El dinero no se libera al host hasta 24 h después de tu entrada.</p>`;
  const moveInInput = $("#reserveForm").moveIn;
  if (!moveInInput.value) {
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    moveInInput.value = nextWeek;
  }
  $("#reserveBackdrop").hidden = false;
});

$("#closeReserve").addEventListener("click", () => closeModal($("#reserveBackdrop")));
$("#reserveBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#reserveBackdrop")); });
$("#reserveForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const fd = new FormData(e.currentTarget);
  const fee = getBookingFee(listing);
  const note = (fd.get("note") || "").trim();
  const moveIn = fd.get("moveIn");
  closeModal($("#reserveBackdrop"));
  closeModal($("#detailBackdrop"));
  openThread(listing.id);
  sendChatMessage(
    `Hola ${listing.host.name}, solicito reserva segura para "${listing.title}" (${listing.price} €/mes, comisión ${fee.amount} €) con entrada el ${moveIn}.${note ? " " + note : ""}`
  );
  e.currentTarget.reset();
  showToast("Solicitud de reserva segura enviada");
});

$("#toggleFavDetail").addEventListener("click", () => {
  if (!activeDetailId) return;
  const idx = state.favorites.indexOf(activeDetailId);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    if (Array.isArray(state.compareIds)) {
      state.compareIds = state.compareIds.filter((x) => x !== activeDetailId);
    }
    $("#toggleFavDetail").textContent = "♡ Guardar en favoritos";
    showToast("Quitado de favoritos");
  } else {
    state.favorites.push(activeDetailId);
    if (Array.isArray(state.compareIds) && state.compareIds.length < 3 && !state.compareIds.includes(activeDetailId)) {
      state.compareIds.push(activeDetailId);
    }
    $("#toggleFavDetail").textContent = "♥ Guardado en favoritos";
    showToast("Guardado en favoritos");
  }
  saveState();
  render();
});

$("#deleteListingBtn").addEventListener("click", () => {
  if (!activeDetailId) return;
  state.customListings = state.customListings.filter((l) => l.id !== activeDetailId);
  state.favorites = state.favorites.filter((id) => id !== activeDetailId);
  state.compareIds = (state.compareIds || []).filter((id) => id !== activeDetailId);
  saveState();
  closeModal($("#detailBackdrop"));
  render();
  showToast("Publicación eliminada");
});

$("#toggleReviewForm").addEventListener("click", () => {
  $("#reviewForm").hidden = !$("#reviewForm").hidden;
});

$("#reviewForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!activeDetailId) return;
  const fd = new FormData(e.currentTarget);
  const authorName = state.profile.anonymousMode ? "Estudiante verificado" : state.profile.name;
  const review = {
    name: authorName,
    rating: fd.get("rating"),
    stay: fd.get("stay") || "Estancia verificada",
    text: fd.get("text").trim()
  };
  if (!state.customReviews[activeDetailId]) state.customReviews[activeDetailId] = [];
  state.customReviews[activeDetailId].unshift(review);
  saveState();
  e.currentTarget.reset();
  openDetail(activeDetailId);
  showToast("Reseña verificada publicada");
});

/* Chat Events */
$("#closeChat").addEventListener("click", () => closeModal($("#chatBackdrop")));
$("#chatBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#chatBackdrop")); });
$("#chatBackBtn").addEventListener("click", openInbox);
$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#chatInput");
  sendChatMessage(input.value);
  input.value = "";
});
document.querySelectorAll("[data-quick]").forEach((b) => b.addEventListener("click", () => {
  sendChatMessage(b.dataset.quick);
}));

/* Publish Modal */
function openPublishModal() { $("#publishBackdrop").hidden = false; }
$("#publishButton").addEventListener("click", openPublishModal);
$("#mobilePublish").addEventListener("click", openPublishModal);
$("#closePublish").addEventListener("click", () => closeModal($("#publishBackdrop")));
$("#publishBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#publishBackdrop")); });

function updatePublishPlanPerk(plan) {
  $("#publishPlanPerk").innerHTML = plan === "pro"
    ? "<strong>Suscripción Host Pro (19 €/mes):</strong> insignia verificada, mayor visibilidad, vídeo destacado y <b>0% comisión</b> en reservas seguras."
    : "<strong>Plan Estándar:</strong> publicación gratuita con verificación básica y comisión del 4% solo si reservas por Roomie.";
}

$("#publishVisibility").addEventListener("change", (e) => {
  $("#publishInviteField").hidden = e.target.value !== "private";
});
$("#publishHousingType").addEventListener("change", (e) => {
  $("#publishRoommatesLabel").hidden = e.target.value === "solo";
});
$("#publishHostPlan").addEventListener("change", (e) => updatePublishPlanPerk(e.target.value));

/* Real Local Photo Upload in Publish Modal */
const MAX_PUBLISH_PHOTOS = 6;

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        try {
          const maxWidth = 960;
          const scale = Math.min(1, maxWidth / (img.width || maxWidth));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function renderPublishPhotoPreviews() {
  const gridEl = $("#publishPhotoPreviews");
  const countEl = $("#publishPhotoCount");
  if (countEl) countEl.textContent = `${uploadedPublishPhotos.length} / ${MAX_PUBLISH_PHOTOS}`;
  if (!gridEl) return;
  gridEl.hidden = uploadedPublishPhotos.length === 0;
  gridEl.innerHTML = uploadedPublishPhotos.map((src, idx) => `
    <div class="photo-preview-item" style="background-image:url('${src}')" data-photo-cover="${idx}" title="${idx === 0 ? "Foto de portada" : "Haz clic para poner como portada"}">
      ${idx === 0 ? '<span class="photo-cover-tag">Portada</span>' : ""}
      <button type="button" class="photo-remove-btn" data-photo-remove="${idx}" aria-label="Quitar foto">×</button>
    </div>
  `).join("");

  gridEl.querySelectorAll("[data-photo-remove]").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const idx = Number(btn.dataset.photoRemove);
    uploadedPublishPhotos.splice(idx, 1);
    renderPublishPhotoPreviews();
  }));

  gridEl.querySelectorAll("[data-photo-cover]").forEach((tile) => tile.addEventListener("click", () => {
    const idx = Number(tile.dataset.photoCover);
    if (idx <= 0) return;
    const [picked] = uploadedPublishPhotos.splice(idx, 1);
    uploadedPublishPhotos.unshift(picked);
    renderPublishPhotoPreviews();
    showToast("Foto marcada como portada");
  }));
}

async function handlePublishFiles(fileList) {
  const files = [...(fileList || [])].filter((f) => f.type && f.type.startsWith("image/"));
  if (!files.length) {
    showToast("Selecciona archivos de imagen (JPG, PNG o WebP)");
    return;
  }
  const remaining = MAX_PUBLISH_PHOTOS - uploadedPublishPhotos.length;
  if (remaining <= 0) {
    showToast(`Máximo ${MAX_PUBLISH_PHOTOS} fotos por anuncio`);
    return;
  }
  const toProcess = files.slice(0, remaining);
  let added = 0;
  for (const file of toProcess) {
    try {
      const dataUrl = await compressImageFile(file);
      uploadedPublishPhotos.push(dataUrl);
      added += 1;
    } catch {
      try {
        uploadedPublishPhotos.push(URL.createObjectURL(file));
        added += 1;
      } catch {}
    }
  }
  renderPublishPhotoPreviews();
  if (added > 0) {
    showToast(added === 1 ? "1 foto añadida al anuncio" : `${added} fotos añadidas al anuncio`);
  }
  if (files.length > remaining) {
    showToast(`Solo se añadieron ${remaining} fotos (máximo ${MAX_PUBLISH_PHOTOS})`);
  }
}

const photoDropzone = $("#publishPhotoDropzone");
const photoInput = $("#publishPhotosInput");
if (photoDropzone && photoInput) {
  photoDropzone.addEventListener("click", () => photoInput.click());
  photoInput.addEventListener("change", (e) => {
    if (e.target.files?.length) handlePublishFiles(e.target.files);
    e.target.value = "";
  });
  photoDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    photoDropzone.classList.add("dragover");
  });
  photoDropzone.addEventListener("dragleave", () => {
    photoDropzone.classList.remove("dragover");
  });
  photoDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    photoDropzone.classList.remove("dragover");
    if (e.dataTransfer?.files?.length) handlePublishFiles(e.dataTransfer.files);
  });
}

$("#publishForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const zone = data.get("zone");
  const baseCoords = ZONE_COORDS[zone] || [40.4168, -3.7038];
  const jitter = () => +((Math.random() - 0.5) * 0.008).toFixed(4);
  const housingType = data.get("housingType");
  const isAnon = Boolean(data.get("anonymous")) || state.profile.anonymousMode;
  const hostName = isAnon ? "Host verificado (anónimo)" : state.profile.name;
  const hostInitials = isAnon ? "••" : state.profile.initials;
  const isPrivate = data.get("visibility") === "private";
  const isPro = data.get("hostPlan") === "pro";
  const isSponsored = Boolean(data.get("sponsored"));
  const availabilityType = data.get("availabilityType") || "now";
  const minStayMonths = Number(data.get("minStayMonths")) || 5;
  const availableText = availabilityType === "september" ? "1 de septiembre" : "Disponible ya";
  const minStayText = minStayMonths <= 5
    ? `${minStayMonths} meses (Erasmus / cuatrimestre)`
    : `${minStayMonths} meses (curso)`;
  const listingImages = uploadedPublishPhotos.length
    ? [...uploadedPublishPhotos]
    : [
        "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80"
      ];

  const newListing = {
    id: Date.now(),
    isMine: true,
    title: data.get("title").trim(),
    zone,
    district: `${ZONE_LABELS[zone] || "Madrid"}`,
    price: Number(data.get("price")),
    housingType,
    roommates: housingType === "solo" ? 0 : Number(data.get("roommates")),
    availabilityType,
    minStayMonths,
    verified: !isAnon,
    public: !isPrivate,
    pro: isPro,
    sponsored: isSponsored,
    bills: Boolean(data.get("bills")),
    video: Boolean(data.get("video")),
    inviteCode: (data.get("inviteCode") || "VALLEY24").trim(),
    description: (data.get("description") || "").trim() || "Vacante recién publicada en Roomie con trato directo y condiciones claras.",
    specs: { size: housingType === "solo" ? "34 m²" : "13 m²", bed: "Cama 135 cm", floor: "3ª planta", available: availableText },
    conditions: { deposit: "1 mes de fianza", minStay: minStayText, contract: "Contrato verificado", rules: data.get("bills") ? "Gastos incluidos" : "Gastos aparte" },
    amenities: [
      data.get("bills") ? "Gastos incluidos" : "Gastos transparentes",
      housingType === "solo" ? "Uso individual" : "Piso compartido",
      "Wi-Fi fibra"
    ],
    profile: { schedule: state.profile.schedule, cleanliness: state.profile.cleanliness, vibe: state.profile.vibe, pets: state.profile.pets },
    images: listingImages,
    markers: [baseCoords[0] + jitter(), baseCoords[1] + jitter()],
    host: {
      name: hostName,
      initials: hostInitials,
      online: true,
      status: "En línea · responde pronto",
      activity: isPro ? "Host Pro · Publicación destacada" : "Publicación verificada",
      response: "10 min",
      rating: "Nuevo"
    },
    reviews: [],
    mates: housingType === "solo"
      ? []
      : [{
          initials: hostInitials,
          name: isAnon ? "Anfitrión" : "Ana",
          info: isAnon || !state.profile.university ? "Estudiante" : "Estudiante · UCM",
          age: 22,
          bio: isAnon ? "Perfil con privacidad activada (no comparte datos personales)." : "Estudiante en Madrid buscando buen ambiente de convivencia.",
          tags: ["Publicación reciente", isAnon ? "Privacidad activada" : "Verificada"]
        }]
  };

  state.customListings.unshift(newListing);
  saveState();
  setView("search");
  closeModal($("#publishBackdrop"));
  e.currentTarget.reset();
  uploadedPublishPhotos = [];
  renderPublishPhotoPreviews();
  updatePublishPlanPerk("free");
  $("#publishInviteField").hidden = true;
  $("#publishRoommatesLabel").hidden = false;
  showToast(isPrivate ? "Vacante privada publicada" : "Vacante publicada con éxito");
});

/* Profile Modal */
$("#profileButton").addEventListener("click", () => {
  syncProfileForm();
  updateProfileAppearance();
  $("#profileBackdrop").hidden = false;
});
$("#closeProfile").addEventListener("click", () => closeModal($("#profileBackdrop")));
$("#profileBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#profileBackdrop")); });

$("#anonymousModeToggle").addEventListener("change", (e) => {
  const f = $("#profileForm");
  if (e.target.checked) {
    f.photo.checked = false;
    f.university.checked = false;
    f.contact.checked = false;
  }
});

$("#profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  state.profile.anonymousMode = f.anonymousMode.checked;
  state.profile.photo = f.photo.checked;
  state.profile.university = f.university.checked;
  state.profile.contact = f.contact.checked;
  state.profile.schedule = f.schedule.value;
  state.profile.cleanliness = f.cleanliness.value;
  state.profile.vibe = f.vibe.value;
  state.profile.pets = f.pets.value;
  saveState();
  render();
  closeModal($("#profileBackdrop"));
  showToast("Privacidad y compatibilidad actualizadas");
});

/* AI Panel */
function toggleAi(show) {
  $("#aiPanel").hidden = !show;
  if (show) $("#aiInput").focus();
}
$("#aiButton").addEventListener("click", () => toggleAi(true));
$("#mobileAi").addEventListener("click", () => toggleAi($("#aiPanel").hidden));
$("#closeAi").addEventListener("click", () => toggleAi(false));

document.querySelectorAll("[data-ai]").forEach((b) => b.addEventListener("click", () => {
  handleAiQuery(b.dataset.ai);
}));
$("#aiForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#aiInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  handleAiQuery(text);
});

/* Arrival Quick-Start Guide */
$("#arrivalGuideBtn").addEventListener("click", () => {
  $("#arrivalUniversity").value = state.university;
  $("#arrivalBackdrop").hidden = false;
});
$("#closeArrival").addEventListener("click", () => closeModal($("#arrivalBackdrop")));
$("#arrivalBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#arrivalBackdrop")); });
$("#arrivalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  state.university = fd.get("university");
  state.referencePoint = { mode: "university", presetId: "", label: "", latlng: null };
  saveState();
  $("#university").value = state.university;

  resetAllFilters();
  $("#budget").value = fd.get("budget");
  const mode = fd.get("housingMode");
  if (mode === "shared" || mode === "solo") {
    const check = [...document.querySelectorAll("#filters input")].find((i) => i.value === mode);
    if (check) check.checked = true;
  }
  if (fd.get("bills")) {
    const billsCheck = [...document.querySelectorAll("#filters input")].find((i) => i.value === "bills");
    if (billsCheck) billsCheck.checked = true;
  }
  if (fd.get("availableNow") && $("#filterAvailability")) {
    $("#filterAvailability").value = "now";
  }
  $("#sortBy").value = "commute";
  setView("search");
  closeModal($("#arrivalBackdrop"));

  const uni = getSelectedUniversity();
  const results = getFilteredListings();
  showToast(`Búsqueda lista hacia ${uni.short} (${results.length} opciones)`);
  toggleAi(true);
  if (results.length) {
    appendAiMessage(
      `<strong>Plan listo para tu llegada (${uni.short}):</strong><br>He ordenado los pisos más rápidos y claros en gastos. Empieza revisando <b>${results[0].title}</b> (${results[0].commute} min, ${results[0].price} €/mes).`,
      false,
      results.slice(0, 2).map((r) => r.id)
    );
  } else {
    appendAiMessage(
      `No hay coincidencias exactas con ese filtro para <b>${uni.short}</b>. Puedes ampliar el presupuesto o quitar "gastos incluidos".`,
      false,
      [],
      [{ label: "Mostrar todos los pisos", onClick: resetAllFilters }]
    );
  }
});

/* Navigation & Keyboard */
document.querySelectorAll(".nav-item, .dock-btn[data-view]").forEach((item) => {
  item.addEventListener("click", () => setView(item.dataset.view));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    hideAddressSuggestions();
    if (isPickingMapPoint) setPickingMapPoint(false);
    ["#detailBackdrop", "#chatBackdrop", "#publishBackdrop", "#profileBackdrop", "#arrivalBackdrop", "#reserveBackdrop", "#aiPanel"].forEach((sel) => {
      const el = $(sel);
      if (el && !el.hidden) closeModal(el);
    });
  }
});

