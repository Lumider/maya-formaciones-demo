import { campanaDe, numeroCampana } from './calendario'

// La campaña y la semana salen de la fecha de hoy según el calendario oficial.
const HOY = campanaDe(new Date())
/** Campaña a n campañas de la actual (-1 = la anterior), ya en 1–13. */
const c = (n: number) => numeroCampana(HOY.campana + n)

/**
 * ÚNICA FUENTE DE DATOS DE LA DEMO.
 * Perfiles, ganancias, requisitos, textos legales y URLs viven aquí.
 * Ningún número se escribe directo en los componentes.
 */

/** Países de la demo. Los montos del config están en soles (Perú) y se adaptan por país. */
export type Pais = 'PE' | 'EC'

export interface DatosPais {
  nombre: string
  /** Símbolo que antecede al monto, sin espacio. */
  simbolo: string
  /** Separador de miles: "S/1,820" en Perú, "$6.360" en Ecuador (igual que el campo de monto de FrYDA). */
  separadorMiles: string
  /** Código de moneda del campo de monto de FrYDA. */
  moneda: string
  /** Factor para llevar un monto en soles a la moneda del país (1 = sin cambio). */
  factor: number
  /**
   * Montos adaptados al país que NO salen del factor: clave = monto en soles del config,
   * valor = monto en la moneda local. Tienen prioridad sobre el factor.
   */
  montosAdaptados: Record<number, number>
}

export type Sigla = 'CNS' | 'CEM' | 'CES' | 'JNR' | 'SNR' | 'SSE' | 'REG'
export type Grupo = 'emprendedora' | 'directora' | 'lider'
export type NivelId = 'consultora' | 'cem' | 'cemSenior' | 'aspirante' | 'directora'

export interface Nivel {
  id: NivelId
  nombre: string
  descripcion: string
  /** Qué se necesita para llegar a este nivel. Los montos van entre llaves, en soles: "{470}". */
  requisitos: string[]
  /** Aclaración que acompaña a los requisitos (opcional). */
  notaRequisitos?: string
  /** Ganancia referencial por campaña; null = no se muestra. */
  gananciaReferencial: number | null
  /** true = la cifra se presenta como "desde S/…". */
  gananciaDesde?: boolean
  /** Etiqueta corta del nodo en el camino compacto del flujo de 2 pantallas. */
  corto: string
  /** El nivel resumido en una línea para el plan del flujo de 2 pantallas; montos entre llaves en soles. */
  resumenPlan?: string
}

/** Línea del desglose de Mi campaña. */
export interface LineaDesglose {
  concepto: string
  monto: number
  /** true = la línea es un programa: su nombre es un enlace que lleva a Programas. */
  programa?: boolean
}

/** Grupo del desglose de Mi campaña, con sus líneas. */
export interface GrupoDesglose {
  titulo: string
  lineas: LineaDesglose[]
  /**
   * true = bonificaciones en producto (premios): se muestran aparte, con su valor referencial,
   * y no suman a la ganancia estimada.
   */
  bonificacion?: boolean
}

export type Intencion = 'quiere' | 'aunNoDecide' | 'noRegistro'

/** Variables que definen si una candidata o emprendedora "cumple". */
export interface Metricas {
  ventaGP: number
  activas: number
  pped: number
}

/** Candidata del grupo de una Directora Junior o Senior (Parte B). */
export type FuenteGanancia = 'ventaPersonal' | 'incorporaYGana' | 'red' | 'eligeCrecer'
/** Etapa del plan de 9 campañas: nivel al que se llega y meta de activas por campaña. */
export interface EtapaPlanConfig {
  llega: NivelId
  /** Estatus que empiezan el plan en esta etapa. */
  desde: Sigla[]
  /** Meta de activas al cierre de cada campaña; null = la lámina no la indica. */
  activas: (number | null)[]
}
export interface Candidata extends Metricas {
  id: string
  nombre: string
  nivel: NivelId
  intencion: Intencion
  /** Sueño registrado (clave de CONFIG.suenos.segundaPersona); solo si quiere ser Directora. */
  sueno?: string
  /** Si se indica, la candidata solo aparece para esos perfiles. */
  soloPara?: Sigla[]
}

/** Resultado de una emprendedora en una campaña (fila de "Ver crecimiento"). */
export interface RegistroCampana extends Metricas {
  campana: number
  califica: NivelId
  /** Índice de morosidad, en porcentaje. */
  im: number
  /** Solo informativo; para el potencial se usa `pped` (el del grupo). */
  ppedDirectos: number
}

/**
 * Campaña cerrada de la propia Emprendedora, como la trae el Tracker de su Directora (BDM).
 * El simulador parte de las últimas 3 para saber cómo viene: retención, activas nuevas y ventas.
 */
export interface CampanaCerrada {
  /** Número de campaña (1–13). */
  campana: number
  /** Consultoras de su grupo que pasaron pedido. */
  activas: number
  /** De esas activas, las que ya estaban activas la campaña anterior. */
  repitieron: number
  /** Venta personal, en soles. */
  ventaPersonal: number
  /** Venta pública del grupo, en soles. */
  ventaGP: number
}

/** Emprendedora del grupo de una Directora hija (Parte C). */
export interface Emprendedora {
  id: string
  nombre: string
  intencion: Intencion
  /** Últimas campañas, la actual primero. La card muestra exactamente historial[0]. */
  historial: RegistroCampana[]
}

export interface DirectoraHija {
  id: string
  nombre: string
  estatus: string
  madre: string
  /** Etiqueta "P. Formadora". */
  formadora: boolean
  /** Formaciones pactadas en su plan de negocio. */
  formacionesPactadas: number
  /** Venta GP de la Directora por campaña, la actual primero (mismas campañas que el historial). */
  ventaGP: number[]
  emprendedoras: Emprendedora[]
}

/** Consultora del grupo de una Emprendedora (Programas · Elige Crecer). */
export interface ConsultoraGrupo {
  id: string
  nombre: string
  nivel: NivelId
  /** Venta personal por campaña, la actual primero. Vacío = nueva, aún sin pedidos. */
  ventas: number[]
  soloPara: Sigla[]
}

/** CEM o CEM Senior del grupo de una Directora que participa en Elige Crecer. */
export interface ParticipanteEligeCrecer {
  id: string
  nombre: string
  nivel: NivelId
  /** Campaña en la que empezó su programa. */
  campanaInicio: number
  /** Activas que creció en cada campaña del programa, desde la de inicio. */
  crecimiento: number[]
}

export interface Ascenso {
  titulo: string
  desde: string
  hacia: string
  beneficios: string[]
  /** Popup del bono: "estás a …" (sigue a "Tienes n Emprendedoras listas para formarse y"). */
  aUnPaso: string
  /** Popup del bono: fila "Te falta: …". */
  falta: string
  /** Popup del bono: qué gana al formar. */
  alFormar: string
}

export interface Perfil {
  sigla: Sigla
  grupo: Grupo
  /** Línea descriptiva del panel "Ver como". */
  descripcion: string
  /** Ganancia estimada actual; null = no se muestra (Líderes). */
  gananciaActual: number | null
  /** Posición en el camino de carrera (solo Emprendedoras). */
  nivel?: NivelId
  /** Resumen "Mi Campaña" del Home. */
  campana: {
    ventaGP: number
    activasGrupo: number
    deudaActual: number
    creditoYanbal: number
    ventaPersonal: number
  }
  /**
   * Últimas 3 campañas cerradas (la más reciente primero), solo Emprendedoras: con ellas el
   * simulador arranca sin preguntar. Las activas de hoy son las de `campana` (lo mismo que ve en
   * el Home); el historial da la retención, las activas nuevas que viene sumando y sus ventas.
   * TODO conectar con el Tracker de la Directora / BDM; en la demo son 3 campañas mock.
   */
  historial?: CampanaCerrada[]
  /** Desglose de Mi campaña; sin las bonificaciones, debe sumar gananciaActual. */
  desglose: GrupoDesglose[]
  /**
   * Avance hacia el siguiente nivel (solo Emprendedoras): texto con montos entre
   * llaves en soles y porcentaje de la barra. TODO: calcularlo desde los requisitos.
   */
  avance?: { texto: string; progreso: number }
}

export const CONFIG = {
  /** Versión de la demo; se muestra en la etiqueta de Configurar demo. */
  version: 'v2',
  paisPorDefecto: 'PE' as Pais,
  paises: {
    PE: { nombre: 'Perú', simbolo: 'S/', separadorMiles: ',', moneda: 'PEN', factor: 1, montosAdaptados: {} },
    EC: {
      nombre: 'Ecuador',
      simbolo: '$',
      separadorMiles: '.',
      moneda: 'USD',
      // Equivalencia del PAR+ 2026: las mismas exigencias están en S/ para Perú y en US$ para Ecuador
      // (Cuadrante A Junior S/22,500 ↔ US$6.000; Senior S/28,200 ↔ US$7.500), es decir S/3.75 por dólar.
      factor: 1 / 3.75,
      // TODO validar con Comercial: el folleto PAR+ de Ecuador no trae ganancias por campaña ni bono de
      // formación; estos montos son los de Perú llevados a dólares con esa equivalencia y redondeados.
      // Los desgloses de Mi campaña suman su total también en dólares.
      montosAdaptados: {
        // Cifra de carrera, bono de formación y umbral de Venta GP
        2300: 613,
        15000: 4000,
        // Requisitos de nivel: Nivel 1 de Ganamás y venta de Grupo Personal de CEM Senior
        470: 125,
        6000: 1600,
        // Ganancia estimada por estatus y ganancia referencial por nivel
        // (sin bonificaciones: cada total es la suma de sus líneas ya adaptadas)
        300: 80,
        600: 160,
        900: 240,
        1300: 346,
        1900: 507,
        3600: 960,
        // Líneas del desglose de Mi campaña
        40: 10,
        50: 15,
        60: 15,
        100: 25,
        120: 30,
        150: 40,
        2700: 720,
        200: 53,
        // Bono Cuadrante A (está en el desglose de Junior y en la composición de Directora, que suma 613)
        400: 107,
        // Avance hacia el siguiente nivel
        1910: 510,
        2400: 640,
      },
    },
  } satisfies Record<Pais, DatosPais> as Record<Pais, DatosPais>,

  campana: {
    actual: HOY.campana,
    etiqueta: `Campaña ${HOY.campana}`,
    corte: `C${HOY.campana} - S${HOY.semana}`,
    actualizado: 'Actualizado 09:30 a.m.',
  },

  /**
   * Cifra de carrera: siempre "desde S/2,300 por campaña". Es la ganancia promedio de una
   * Directora Junior en Perú (correo "Información solicitada - FND", docs/fuentes).
   */
  gananciaDirectora: 2300,

  /** Directora madre por defecto de las Emprendedoras. */
  directoraPorDefecto: 'Gabriela',

  video: {
    youtubeId: 'oplEkod1eLY',
    url: 'https://www.youtube.com/watch?v=oplEkod1eLY',
  },

  urls: {
    /** Texto corto del enlace de la proyección en los mensajes de la Líder. TODO: enlace real. */
    linkProyeccion: 'maya.yanbal.com/proyeccion',
    /** Texto corto con el que se muestra el enlace a Mi carrera en los mensajes. TODO: enlace real. */
    linkMiCarrera: 'maya.yanbal.com/mi-carrera',
  },

  /** Bono de Formación de Nueva Directora (Junior y Senior): S/600. Nunca va en mensajes a candidatas o emprendedoras. */
  bonoFormacion: 600,
  /** Cómo se paga el bono (popup de Formaciones). TODO validar con Comercial. */
  bonoFormacionNota: '*Bono de {100} durante 6 campañas.',

  /** Umbrales de "cumple": los mismos para la vista de Directora y la de Líderes. */
  umbrales: { ventaGP: 15000, activas: 10, pped: 3 } satisfies Metricas as Metricas,

  /**
   * Simulador de carrera (Emprendedoras). TODO validar con Comercial:
   * ritmos y reparto de campañas por etapa (tomados del simulador anterior).
   */
  simulador: {
    anioActual: HOY.anio,
    campanasPorAnio: 13,
    /**
     * Simulador de formación: qué hace la candidata y qué le toca a su Directora en cada etapa
     * (dicho a la Directora y, para la vista de la Líder, en tercera persona).
     */
    acompanamiento: {
      cem: {
        ella: 'Logra su venta en Nivel 1 e incorpora a su primera consultora activa.',
        tu: 'Ayúdala a pensar en 3 conocidas que venderían bien y acompaña esa primera incorporación.',
        suDirectora: 'La ayuda a pensar en 3 conocidas que venderían bien y acompaña esa primera incorporación.',
      },
      cemSenior: {
        ella: 'Logra sus 4 requisitos en una misma campaña: venta en Nivel 1, 2 primeros pedidos, 5 activas y venta de su Grupo Personal.',
        tu: 'Preséntale la carrera en un semillero y acompaña sus requisitos campaña a campaña.',
        suDirectora: 'Le presenta la carrera en un semillero y acompaña sus requisitos campaña a campaña.',
      },
      aspirante: {
        ella: 'Completa sus 8 cursos y pasa la entrevista de postulación.',
        tu: 'Acompáñala en su postulación y prepárala para la entrevista.',
        suDirectora: 'La acompaña en su postulación y la prepara para la entrevista.',
      },
      directora: {
        ella: 'Sigue el programa Fórmate como Directora: primeros pedidos y desarrollo de su grupo.',
        tu: 'Transfiérele la gestión poco a poco y trabaja tu crecimiento paralelo.',
        suDirectora: 'Le transfiere la gestión poco a poco y trabaja su crecimiento paralelo.',
      },
    } as Partial<Record<NivelId, { ella: string; tu: string; suDirectora: string }>>,
    /**
     * Plan de formación de Nueva Directora en 9 campañas (lámina de Comercial): metas mínimas de
     * activas por etapa; las metas reales salen de los umbrales de venta de `reglas`. Las ganancias de
     * cada campaña se calculan con `reglas`, en soles.
     * TODO validar con Comercial: metas de activas de C4–C5 y C7–C8 (la lámina solo da la meta
     * al cierre de cada etapa).
     */
    plan: {
      /** "Refleja la retención del 80%": activas que repiten pedido de una campaña a la siguiente. */
      retencion: 0.8,
      /** Tope del selector de activas. */
      maxActivas: 40,
      /** Primeros pedidos que la metodología pide cada campaña (4 desde 2027). */
      primerosPedidos: 4,
      /** Cómo se logran: 2 spa faciales por semana, 8 en la campaña. */
      spaFacial: { porSemana: 2, porCampana: 8 },
      /** Nombres de las fuentes de la ganancia de cada campaña (valen para la Emprendedora y para su candidata). */
      fuentes: {
        ventaPersonal: 'Venta personal',
        incorporaYGana: 'Incorpora y Gana',
        red: 'Ganancia del grupo',
        eligeCrecer: 'Elige Crecer',
      } as Record<FuenteGanancia, string>,
      /** Cómo se explica cada fuente en "De dónde sale tu ganancia". */
      fuentesDetalle: {
        ventaPersonal: 'lo que ya ganas con tus pedidos',
        incorporaYGana: '{150} por cada activa nueva',
        red: 'un porcentaje de la venta de tu grupo',
        eligeCrecer: 'el bono de tu nivel de Elige Crecer cada 3 campañas: {240}, {480} o {680}',
      } as Record<FuenteGanancia, string>,
      /**
       * Reglas con las que se calcula la ganancia de cada campaña, en soles. Vienen del correo de
       * Comercial y de la Calculadora Potencial Directora de la web de BDM (docs/propuesta-simulador-calculadora-bdm.md):
       * - Venta personal: lo que ya gana con sus pedidos; la misma cifra que la composición de la
       *   ganancia de Directora (beneficiosDirectora).
       * - Incorpora y Gana: S/150 por cada nueva consultora → por cada primer pedido del plan.
       * - Elige Crecer: el bono del nivel elegido (programas.eligeCrecer.niveles) cada 3 campañas.
       *   El nivel también define el ritmo del plan: Nivel 3 = las campañas de la metodología,
       *   Nivel 2 y Nivel 1 estiran el plan.
       * - Retención y venta personal: por defecto las de aquí; si el perfil trae historial, las suyas.
       * - Ganancia del grupo: el porcentaje del nivel que tiene durante la etapa sobre la venta del
       *   grupo (activas × venta por activa + su venta personal). CEM Senior 4% con tope de 285 por
       *   campaña, Aspirante 5% (8% desde 18,400 de venta del grupo), Directora 10%. La calculadora
       *   aplica además un margen que aquí no se modela.
       * - Umbrales: venta del grupo que pide cada ascenso; de ahí salen las activas meta de la etapa
       *   (la lámina de 9 campañas queda como mínimo). Con 582 por activa y 470 de venta personal dan
       *   23 activas para Aspirante y 39 para Directora, igual que la calculadora.
       * TODO validar con Comercial: venta por activa (582 sale del caso que se usó en la calculadora) y
       * umbrales para Ecuador (aquí se convierten con el factor del país).
       */
      reglas: {
        ventaPersonal: 275,
        incorporaYGanaPorNueva: 150,
        /** Venta pública por activa del grupo, por campaña. */
        ventaPorActiva: 582,
        /** Venta personal (Nivel 1 de Ganamás) que suma a la venta del grupo. */
        ventaPersonalNivel1: 470,
        red: {
          porcentaje: { consultora: 0, cem: 0, cemSenior: 0.04, aspirante: 0.05, directora: 0.1 } as Record<NivelId, number>,
          tope: { cemSenior: 285 } as Partial<Record<NivelId, number>>,
          aspiranteAlto: { ventaGrupo: 18400, porcentaje: 0.08 },
        },
        /** Venta pública del grupo que pide cada ascenso. */
        umbrales: { aspirante: 13800, directora: 23000 } as Partial<Record<NivelId, number>>,
      },
      etapas: [
        { llega: 'cemSenior', desde: ['CNS', 'CEM'], activas: [5, 8, 13] },
        { llega: 'aspirante', desde: ['CES'], activas: [null, null, 21] },
        { llega: 'directora', desde: [], activas: [null, null, 30] },
      ] as EtapaPlanConfig[],
    },
  },

  /** Mínimo de consultoras activas en el Grupo Personal para calificar como Directora. */
  activasDirectora: 20,

  /**
   * Beneficios del modal "Así una Directora gana". Los que llevan monto reparten la ganancia
   * promedio de Directora Junior y suman CONFIG.gananciaDirectora (se comprueba al final); el bono
   * de desempeño es el de Cuadrante A de Junior a Regional. TODO validar con Comercial: criterio del viaje.
   */
  beneficiosDirectora: [
    {
      icono: 'monedero',
      titulo: 'Tu venta personal',
      monto: 275,
      detalle: 'Lo que ya ganas con tus pedidos, en Nivel 1 de Ganamás.',
    },
    {
      icono: 'bolsa',
      titulo: 'Tu Grupo Personal',
      monto: 1625,
      detalle: 'Hoy ganas 4% y 2%. Como Directora, el 10% de la venta de tu grupo, con al menos {activas} activas.',
      /** Para quienes aún no ganan por grupo (CNS y CEM). */
      detalleSinGrupo: 'El 10% de la venta de tu grupo, con al menos {activas} activas.',
    },
    {
      icono: 'moneda',
      titulo: 'Bono de desempeño',
      monto: 400,
      detalle: 'Al cumplir la meta de venta de tu grupo y sus primeros pedidos.',
    },
    {
      icono: 'avion',
      titulo: 'Viaje del año: Cumbre Mundial, París 2026',
      detalle: 'Van las Directoras que crecen durante el año. El video de arriba es de la última Cumbre.',
    },
  ] as {
    icono: 'monedero' | 'bolsa' | 'moneda' | 'avion'
    titulo: string
    /** Parte de la ganancia de Directora, en soles. */
    monto?: number
    detalle: string
    detalleSinGrupo?: string
  }[],

  /** Selector de flujo al tocar "Ver cómo se gana" (para comparar variantes en entrevistas). */
  selectorFlujo: {
    titulo: '¿Cómo quieres verlo?',
    opciones: {
      guiado: { titulo: 'Paso a paso', detalle: 'Video y beneficios → tu sueño → tu camino.' },
      directo: { titulo: 'Mi plan directo', detalle: 'Tu negocio hoy → tu plan hacia Directora.' },
    },
  },

  /** Flujo de 2 pantallas: "Tu hoy" → "Tu plan". */
  flujoDos: {
    hoy: {
      brechaTitulo: 'Dos niveles más arriba, como Directora:',
      brechaDetalle: 'Con el 10% de la venta de tu grupo y al menos {activas} activas.',
      video: 'Mira cómo lo logró una Directora como tú (1 min)',
      pregunta: '¿Qué harías con esa ganancia?',
    },
    plan: {
      acompanamiento: 'verá este plan para acompañarte campaña a campaña.',
      microcopy: 'No te compromete a nada: el plan se ajusta a tu ritmo.',
      avisoIntencion: 'Tu plan quedó registrado. Tu Directora te acompañará.',
    },
  },

  legales: {
    ganancia: '*Ganancia estimada referencial por campaña.',
    simulador: '*Ganancia estimada referencial por campaña. El plan es una proyección, no una promesa de ingresos.',
    bono: '*Bono referencial, sujeto a las condiciones del programa de formación.',
  },

  suenos: {
    opciones: ['Comprar mi casa', 'Universidad de mis hijos', 'Viajar en familia', 'Tener mi negocio'],
    otro: 'Otro',
    maxCaracteresOtro: 40,
    /** TODO: definir si el monto es obligatorio. */
    /** El mismo sueño dicho en segunda persona, para los mensajes de la Directora. */
    segundaPersona: {
      'Comprar mi casa': 'comprar tu casa',
      'Universidad de mis hijos': 'pagar la universidad de tus hijos',
      'Viajar en familia': 'viajar en familia',
      'Tener mi negocio': 'tener tu negocio',
      'Pagar estudios': 'pagar tus estudios',
    } as Record<string, string>,
  },

  /**
   * Camino de carrera, de menor a mayor. Las ganancias referenciales son las ganancias promedio
   * por campaña en Perú que mandó Comercial (correo "Información solicitada - FND").
   */
  niveles: [
    {
      id: 'consultora',
      nombre: 'Consultora',
      descripcion: 'El punto de partida: vendes productos Yanbal y ganas por tu venta personal.',
      requisitos: [],
      gananciaReferencial: null,
      corto: 'CNS',
    },
    {
      id: 'cem',
      nombre: 'Consultora Emprendedora',
      descripcion: 'Además de vender, incorporas nuevas consultoras y ganas por cada una.',
      requisitos: ['Venta personal en Nivel 1 de Ganamás ({470})', '1 nueva consultora activa en Nivel 1'],
      gananciaReferencial: 900,
      corto: 'CEM',
      resumenPlan: 'Venta en Nivel 1 ({470}) y tu primera consultora activa.',
    },
    {
      id: 'cemSenior',
      nombre: 'Consultora Emprendedora Senior',
      descripcion: 'Lideras tu propio grupo y ganas un porcentaje de sus ventas.',
      notaRequisitos: 'En una misma campaña:',
      requisitos: [
        'Venta personal en Nivel 1 de Ganamás ({470})',
        '2 primeros pedidos directos',
        '5 activas directas',
        'Venta de Grupo Personal de {6000}',
      ],
      gananciaReferencial: 1300,
      corto: 'CEM SR',
      resumenPlan: 'En una campaña: Nivel 1, 2 primeros pedidos, 5 activas y {6000} de venta de grupo.',
    },
    {
      id: 'aspirante',
      nombre: 'Aspirante',
      descripcion: 'Entras al programa Fórmate como Directora, con acompañamiento de tu Directora.',
      requisitos: [
        'Venta de Grupo Personal al 60% de la meta',
        'Mantener calificación de Consultora Emprendedora Senior',
        'Morosidad dentro del límite',
        'Entrevista de postulación',
      ],
      gananciaReferencial: 1900,
      corto: 'ASP',
      resumenPlan: '60% de la meta de venta de grupo, calificación al día, morosidad bajo 5% y entrevista.',
    },
    {
      id: 'directora',
      nombre: 'Directora',
      descripcion: 'Diriges tu Grupo Personal y accedes a bonos, reconocimientos y viajes.',
      requisitos: [
        'Venta personal en Nivel 1 de Ganamás ({470})',
        '3 primeros pedidos en el grupo',
        '20 activas en el grupo',
        'Meta de venta del grupo completa',
        'Morosidad dentro del límite',
        '8 cursos completados',
      ],
      gananciaReferencial: 2300,
      gananciaDesde: true,
      corto: 'DIR',
      resumenPlan: '20 activas, meta de venta completa y 8 cursos → ganas desde {2300} por campaña.',
    },
  ] satisfies Nivel[] as Nivel[],

  perfiles: {
    CNS: {
      sigla: 'CNS',
      grupo: 'emprendedora',
      descripcion: 'Consultora — vende, aún no ha incorporado a nadie',
      gananciaActual: 300,
      nivel: 'consultora',
      campana: { ventaGP: 0, activasGrupo: 0, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 520 },
      historial: [
        { campana: c(-1), activas: 0, repitieron: 0, ventaPersonal: 520, ventaGP: 0 },
        { campana: c(-2), activas: 0, repitieron: 0, ventaPersonal: 480, ventaGP: 0 },
        { campana: c(-3), activas: 0, repitieron: 0, ventaPersonal: 510, ventaGP: 0 },
      ],
      desglose: [
        {
          titulo: 'Mi Venta Personal',
          lineas: [{ concepto: 'Escala del 25% dto.', monto: 300 }],
        },
        { titulo: 'Bonificaciones', bonificacion: true, lineas: [{ concepto: 'Wafflera Oster', monto: 50 }] },
      ],
      avance: { texto: 'Siguiente paso: Consultora Emprendedora — te falta tu primera consultora activa.', progreso: 15 },
    },
    CEM: {
      sigla: 'CEM',
      grupo: 'emprendedora',
      descripcion: 'Consultora Emprendedora — vende e incorpora nuevas consultoras',
      gananciaActual: 900,
      nivel: 'cem',
      campana: { ventaGP: 400, activasGrupo: 1, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 400 },
      historial: [
        { campana: c(-1), activas: 1, repitieron: 1, ventaPersonal: 400, ventaGP: 400 },
        { campana: c(-2), activas: 1, repitieron: 0, ventaPersonal: 430, ventaGP: 380 },
        { campana: c(-3), activas: 0, repitieron: 0, ventaPersonal: 390, ventaGP: 0 },
      ],
      desglose: [
        {
          titulo: 'Venta Personal',
          lineas: [{ concepto: 'Escala del 25% dto.', monto: 450 }],
        },
        {
          titulo: 'Bonificaciones',
          bonificacion: true,
          lineas: [
            { concepto: 'Microondas Oster', monto: 100 },
            { concepto: 'Wafflera Oster', monto: 40 },
          ],
        },
        {
          titulo: 'Programas',
          // Incorpora y Gana: hasta S/150 por cada nueva consultora. Elige Crecer: hasta S/600 por 3 campañas.
          lineas: [
            { concepto: 'Incorpora y Gana', monto: 150, programa: true },
            { concepto: 'Elige Crecer', monto: 300, programa: true },
          ],
        },
      ],
      avance: { texto: 'Siguiente paso: CEM Senior — te faltan {2400} de venta de tu Grupo Personal.', progreso: 40 },
    },
    CES: {
      sigla: 'CES',
      grupo: 'emprendedora',
      descripcion: 'Consultora Emprendedora Senior — lidera un grupo propio de consultoras',
      gananciaActual: 1300,
      nivel: 'cemSenior',
      campana: { ventaGP: 6400, activasGrupo: 6, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 480 },
      historial: [
        { campana: c(-1), activas: 6, repitieron: 4, ventaPersonal: 480, ventaGP: 6400 },
        { campana: c(-2), activas: 5, repitieron: 4, ventaPersonal: 470, ventaGP: 5900 },
        { campana: c(-3), activas: 4, repitieron: 3, ventaPersonal: 500, ventaGP: 5600 },
      ],
      desglose: [
        {
          titulo: 'Venta Grupo Personal',
          lineas: [
            { concepto: '4% de la venta de tus hijas', monto: 500 },
            { concepto: '2% de la venta de tus nietas', monto: 200 },
          ],
        },
        { titulo: 'Venta Personal', lineas: [{ concepto: 'Escala del 25% dto.', monto: 300 }] },
        {
          titulo: 'Programas',
          lineas: [
            { concepto: 'Incorpora y Gana', monto: 150, programa: true },
            { concepto: 'Elige Crecer', monto: 150, programa: true },
          ],
        },
      ],
      avance: { texto: 'Siguiente paso: Aspirante — te faltan {1910} de venta de tu Grupo Personal.', progreso: 68 },
    },
    JNR: {
      sigla: 'JNR',
      grupo: 'directora',
      descripcion: 'Directora Junior — gestiona su Grupo Personal, aún sin hijas directoras',
      gananciaActual: 2300,
      campana: { ventaGP: 18400, activasGrupo: 24, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 800 },
      desglose: [
        { titulo: 'Venta Grupo Personal', lineas: [{ concepto: 'Honorarios 10%', monto: 1840 }] },
        { titulo: 'Bonos', lineas: [{ concepto: 'Bono Cuadrante A', monto: 400 }] },
        { titulo: 'Venta Personal', lineas: [{ concepto: 'Escala del 25% dto.', monto: 60 }] },
        {
          titulo: 'Bonificaciones',
          bonificacion: true,
          lineas: [
            { concepto: 'Microondas Oster', monto: 100 },
            { concepto: 'Wafflera Oster', monto: 40 },
          ],
        },
      ],
    },
    SNR: {
      sigla: 'SNR',
      grupo: 'directora',
      descripcion: 'Directora Senior — ya formó a una Directora',
      gananciaActual: 3600,
      campana: { ventaGP: 24500, activasGrupo: 31, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 800 },
      desglose: [
        { titulo: 'Venta Grupo Personal', lineas: [{ concepto: 'Honorarios 10%', monto: 2450 }] },
        { titulo: 'Ganancia por hijas Directoras', lineas: [{ concepto: 'Comisión 4.5% por 1 hija Directora', monto: 900 }] },
        { titulo: 'Venta Personal', lineas: [{ concepto: 'Escala del 25% dto.', monto: 250 }] },
        {
          titulo: 'Bonificaciones',
          bonificacion: true,
          lineas: [
            { concepto: 'Microondas Oster', monto: 100 },
            { concepto: 'Wafflera Oster', monto: 40 },
          ],
        },
      ],
    },
    SSE: {
      sigla: 'SSE',
      grupo: 'directora',
      // En esta demo la Super Senior sigue el mismo flujo que Junior y Senior (Formaciones y sus candidatas).
      descripcion: 'Directora Super Senior — ya formó a 3 Directoras',
      gananciaActual: 6000,
      campana: { ventaGP: 31000, activasGrupo: 36, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 800 },
      desglose: [
        { titulo: 'Venta Grupo Personal', lineas: [{ concepto: 'Honorarios 10%', monto: 3100 }] },
        { titulo: 'Ganancia por hijas Directoras', lineas: [{ concepto: 'Comisión 5% por 3 hijas Directoras', monto: 2700 }] },
        { titulo: 'Venta Personal', lineas: [{ concepto: 'Escala del 25% dto.', monto: 200 }] },
        {
          titulo: 'Bonificaciones',
          bonificacion: true,
          lineas: [
            { concepto: 'Microondas Oster', monto: 100 },
            { concepto: 'Wafflera Oster', monto: 40 },
          ],
        },
      ],
    },
    REG: {
      sigla: 'REG',
      grupo: 'lider',
      descripcion: 'Directora Regional — lidera una región de Directoras',
      gananciaActual: null,
      campana: { ventaGP: 80000, activasGrupo: 96, deudaActual: 120, creditoYanbal: 807, ventaPersonal: 800 },
      desglose: [],
    },
  } satisfies Record<Sigla, Perfil> as Record<Sigla, Perfil>,

  /** Bloque de ascenso del popup del bono, por perfil. TODO: validar porcentajes y reglas. */
  ascensos: {
    JNR: {
      titulo: 'Forma 1 Directora y asciende a Directora Senior.',
      desde: 'Directora Junior',
      hacia: 'Directora Senior',
      beneficios: [
        'Empiezas a ganar 4.5% por la venta de tus hijas Directoras',
        'Bono de formación de {600} por cada nueva Directora',
        'Quedas a 2 formaciones de Super Senior',
      ],
      aUnPaso: 'estás a una formación de ascender a Directora Senior',
      falta: '1 formación para ser Senior',
      alFormar: 'Al formar ganarás 4.5% cada campaña por la venta de tus hijas Directoras.',
    },
    SNR: {
      titulo: 'Forma 2 Directoras más y asciende a Super Senior.',
      desde: 'Directora Senior',
      hacia: 'Directora Super Senior',
      beneficios: [
        'Ganas 5% por tus hijas Directoras (hoy 4.5%)',
        'Empiezas a ganar por tus nietas Directoras (0.3%)',
        'Quedas a 2 formaciones de Regional',
      ],
      aUnPaso: 'estás a 2 formaciones de ascender a Directora Super Senior',
      falta: '2 formaciones para ser Super Senior',
      alFormar: 'Al formar ganarás 5% cada campaña por la venta de tus hijas Directoras (hoy 4.5%).',
    },
  } as Partial<Record<Sigla, Ascenso>>,

  /** Textos de la Parte B que dependen de la primera variable que la candidata no cumple. */
  faltantes: {
    pped: {
      aviso: 'Le faltan primeros pedidos: motívala a incorporar esta campaña.',
      mensaje: 'sumar primeros pedidos',
    },
    activas: {
      aviso: 'Le faltan activas: ayúdala a reactivar a su grupo.',
      mensaje: 'sumar activas en tu grupo',
    },
    ventaGP: {
      aviso: 'Le falta venta de grupo: revisen juntas su plan de campaña.',
      mensaje: 'subir la venta de tu grupo',
    },
  } satisfies Record<keyof Metricas, { aviso: string; mensaje: string }>,

  /** Candidatas del Grupo Personal de las Directoras Junior, Senior y Super Senior. */
  candidatas: [
    { id: 'luciana-grande', nombre: 'Luciana Grande', nivel: 'cemSenior', ventaGP: 21200, activas: 10, pped: 7, intencion: 'quiere', sueno: 'Comprar mi casa' },
    { id: 'maria-ramos', nombre: 'María Ramos', nivel: 'cemSenior', ventaGP: 15200, activas: 10, pped: 2, intencion: 'quiere', sueno: 'Pagar estudios' },
    { id: 'diego-vasquez', nombre: 'Diego Vásquez', nivel: 'cem', ventaGP: 15200, activas: 10, pped: 2, intencion: 'quiere', sueno: 'Tener mi negocio' },
    { id: 'carolina-rios', nombre: 'Carolina Ríos', nivel: 'consultora', ventaGP: 5200, activas: 0, pped: 3, intencion: 'quiere', sueno: 'Viajar en familia' },
    { id: 'elena-paz', nombre: 'Elena Paz', nivel: 'cemSenior', ventaGP: 18500, activas: 22, pped: 3, intencion: 'noRegistro' },
    { id: 'rosa-medina', nombre: 'Rosa Medina', nivel: 'cemSenior', ventaGP: 17500, activas: 20, pped: 3, intencion: 'noRegistro' },
    { id: 'patricia-solis', nombre: 'Patricia Solís', nivel: 'cemSenior', ventaGP: 19800, activas: 12, pped: 5, intencion: 'quiere', sueno: 'Pagar estudios', soloPara: ['SNR', 'SSE'] },
    { id: 'carmen-vela', nombre: 'Carmen Vela', nivel: 'cemSenior', ventaGP: 18900, activas: 11, pped: 4, intencion: 'quiere', sueno: 'Tener mi negocio', soloPara: ['SNR', 'SSE'] },
  ] as Candidata[],

  /**
   * Programas (sección del menú). Solo "Elige Crecer" está construido.
   * TODO validar con Comercial: bonos, escalones y duración del programa.
   */
  programas: {
    pestanas: ['Elige Crecer', 'Incorpora y Gana', 'Ganamás'],
    /** Venta personal que define el Nivel 1 de Ganamás (en soles). */
    nivel1Ganamas: 470,
    eligeCrecer: {
      /** Campañas que dura el programa. */
      campanas: 3,
      /**
       * Niveles: activas que hay que crecer en las 3 campañas y bono que se gana, por país (en su
       * moneda). Reglas de Comercial: el programa puede empezar en cualquier campaña; en 3 campañas
       * debe lograr lo que pide el nivel; si en una campaña no suma ninguna activa, vuelve a empezar
       * en la siguiente; a la Emprendedora se le pide el Nivel 1 como mínimo. El simulador cobra el
       * bono del nivel elegido cada 3 campañas.
       * TODO validar con Comercial: bonos de Ecuador (son los de Perú a S/3.75 por dólar).
       */
      niveles: [
        { activas: 2, bono: { PE: 240, EC: 65 } },
        { activas: 4, bono: { PE: 480, EC: 130 } },
        { activas: 6, bono: { PE: 680, EC: 180 } },
      ] as { activas: number; bono: Record<Pais, number> }[],
      /** Avance propio de la Emprendedora (CEM y CEM Senior; la Consultora aún no participa). */
      miAvance: {
        CEM: { campanaInicio: HOY.campana - 1, crecimiento: [2, 2] },
        CES: { campanaInicio: HOY.campana - 1, crecimiento: [1, 1] },
      } as Partial<Record<Sigla, { campanaInicio: number; crecimiento: number[] }>>,
      /** Consultoras a las que la Emprendedora puede acompañar. */
      consultoras: [
        { id: 'lorena-guzman', nombre: 'Lorena Guzmán', nivel: 'consultora', ventas: [470, 470, 200], soloPara: ['CEM', 'CES'] },
        { id: 'fernanda-montero', nombre: 'Fernanda Montero', nivel: 'consultora', ventas: [420, 470, 220], soloPara: ['CEM', 'CES'] },
        { id: 'tania-olivares', nombre: 'Tania Olivares', nivel: 'consultora', ventas: [], soloPara: ['CES'] },
      ] as ConsultoraGrupo[],
      /** CEM y CEM Senior del grupo de la Directora (Junior y Senior ven la misma lista). */
      participantes: [
        { id: 'laura-picon', nombre: 'Laura Picón', nivel: 'cemSenior', campanaInicio: HOY.campana - 1, crecimiento: [4, 0] },
        { id: 'dante-aguilar', nombre: 'Dante Aguilar', nivel: 'cem', campanaInicio: HOY.campana - 1, crecimiento: [1, 1] },
        { id: 'julieta-farfan', nombre: 'Julieta Farfán', nivel: 'cemSenior', campanaInicio: HOY.campana - 2, crecimiento: [2, 2, 2] },
      ] as ParticipanteEligeCrecer[],
    },
  },

  /** Parte C · Líderes (en esta demo, solo la Regional). */
  lideres: {
    /** Total de LID de la Líder (denominador de "Tienes n/total LID con emprendedoras"). */
    totalLid: 20,
    /** Resumen "Mi Campaña" del Home de la Líder (como en el frame, en dinero). */
    campana: [
      { etiqueta: 'Sueño: Tokio', valor: 'Sí Proyectas', icono: 'sueno' },
      { etiqueta: 'Venta Familiar', valor: 80000, moneda: true, icono: 'dinero' },
      { etiqueta: 'Líder Poderosa', valor: 'Sí Proyecta', icono: 'liderPoderosa' },
      { etiqueta: 'Venta GP actual', valor: 800000, moneda: true, icono: 'dinero' },
      { etiqueta: 'Activas GP', valor: 23, icono: 'check' },
      { etiqueta: 'Primeros Pedidos', valor: 3, icono: 'primerosPedidos' },
      { etiqueta: 'Índice de Morosidad', valor: '2.54%', icono: 'morosidad' },
      { etiqueta: 'Deuda actual', valor: 27000, moneda: true, icono: 'deuda' },
      { etiqueta: 'Cuadrante', valor: 'A', icono: 'cuadrante' },
      { etiqueta: 'Crédito Yanbal', valor: 27000, moneda: true, icono: 'credito' },
    ] as { etiqueta: string; valor: string | number; moneda?: boolean; icono: string }[],
    /** Accesos de "Mis Directoras" con su contador fijo. Solo "Con Aspirante" entra a Emprendedoras; el resto está fuera del alcance de la demo. */
    accesos: [
      { etiqueta: 'Cuadrante D', contador: 2 },
      { etiqueta: 'No logra meta', contador: 10 },
      { etiqueta: 'Con Aspirante', contador: 1, abreEmprendedoras: true },
      { etiqueta: 'Sin CEM/CES', contador: 1 },
      { etiqueta: 'Sin Estrella', contador: 1 },
    ],
    directoras: [
      {
        id: 'lorena-nunez',
        nombre: 'Lorena Núñez',
        estatus: 'SSR',
        madre: 'Giordana L.',
        formadora: true,
        formacionesPactadas: 1,
        ventaGP: [78800, 72900, 63700, 64100],
        emprendedoras: [
          {
            id: 'ena-molocho',
            nombre: 'Ena Molocho',
            intencion: 'quiere',
            historial: [
              { campana: c(0), ventaGP: 21200, califica: 'cemSenior', im: 2.3, activas: 12, ppedDirectos: 2, pped: 4 },
              { campana: c(-1), ventaGP: 19400, califica: 'cemSenior', im: 2.9, activas: 11, ppedDirectos: 2, pped: 3 },
              { campana: c(-2), ventaGP: 17800, califica: 'cem', im: 3.4, activas: 10, ppedDirectos: 1, pped: 2 },
              { campana: c(-3), ventaGP: 16900, califica: 'cem', im: 3.1, activas: 9, ppedDirectos: 1, pped: 2 },
            ],
          },
          {
            id: 'pamela-ramos',
            nombre: 'Pamela Ramos',
            intencion: 'quiere',
            historial: [
              { campana: c(0), ventaGP: 18600, califica: 'cemSenior', im: 2.6, activas: 11, ppedDirectos: 2, pped: 3 },
              { campana: c(-1), ventaGP: 17100, califica: 'cemSenior', im: 2.8, activas: 10, ppedDirectos: 1, pped: 3 },
              { campana: c(-2), ventaGP: 15900, califica: 'cem', im: 3.1, activas: 9, ppedDirectos: 1, pped: 2 },
              { campana: c(-3), ventaGP: 15200, califica: 'cem', im: 3.0, activas: 9, ppedDirectos: 1, pped: 2 },
            ],
          },
          {
            id: 'rocio-huertas',
            nombre: 'Rocío Huertas',
            intencion: 'aunNoDecide',
            historial: [
              { campana: c(0), ventaGP: 16400, califica: 'cemSenior', im: 2.8, activas: 10, ppedDirectos: 1, pped: 3 },
              { campana: c(-1), ventaGP: 15600, califica: 'cemSenior', im: 3.0, activas: 10, ppedDirectos: 1, pped: 2 },
              { campana: c(-2), ventaGP: 14800, califica: 'cem', im: 3.2, activas: 9, ppedDirectos: 1, pped: 2 },
              { campana: c(-3), ventaGP: 14100, califica: 'cem', im: 3.5, activas: 8, ppedDirectos: 0, pped: 1 },
            ],
          },
          {
            id: 'maria-mercedes',
            nombre: 'María Mercedes',
            intencion: 'quiere',
            historial: [
              { campana: c(0), ventaGP: 6800, califica: 'cem', im: 4.1, activas: 5, ppedDirectos: 1, pped: 1 },
              { campana: c(-1), ventaGP: 6100, califica: 'cem', im: 3.8, activas: 5, ppedDirectos: 0, pped: 1 },
              { campana: c(-2), ventaGP: 4900, califica: 'consultora', im: 4.4, activas: 4, ppedDirectos: 0, pped: 0 },
              { campana: c(-3), ventaGP: 4200, califica: 'consultora', im: 4.0, activas: 4, ppedDirectos: 0, pped: 0 },
            ],
          },
        ],
      },
      {
        id: 'rosanna-carol-palacios',
        nombre: 'Rosanna Carol Palacios',
        estatus: 'SSR',
        madre: 'María R.',
        formadora: false,
        formacionesPactadas: 1,
        ventaGP: [61200, 58400, 55900, 56300],
        emprendedoras: [
          {
            id: 'karla-ruiz',
            nombre: 'Karla Ruiz',
            intencion: 'quiere',
            historial: [
              { campana: c(0), ventaGP: 9800, califica: 'cemSenior', im: 3.0, activas: 8, ppedDirectos: 1, pped: 2 },
              { campana: c(-1), ventaGP: 9100, califica: 'cemSenior', im: 3.3, activas: 7, ppedDirectos: 1, pped: 2 },
              { campana: c(-2), ventaGP: 8300, califica: 'cem', im: 3.6, activas: 7, ppedDirectos: 1, pped: 1 },
              { campana: c(-3), ventaGP: 7900, califica: 'cem', im: 3.4, activas: 6, ppedDirectos: 0, pped: 1 },
            ],
          },
        ],
      },
    ] as DirectoraHija[],
  },

  /** Agrupación de los botones del panel "Ver como". */
  verComo: [
    { titulo: 'EMPRENDEDORAS', siglas: ['CNS', 'CEM', 'CES'] },
    { titulo: 'DIRECTORAS', siglas: ['JNR', 'SNR', 'SSE', 'REG'] },
  ] as { titulo: string; siglas: Sigla[] }[],
}

export const SIGLAS = Object.keys(CONFIG.perfiles) as Sigla[]

export function esSigla(valor: string | null | undefined): valor is Sigla {
  return !!valor && (SIGLAS as string[]).includes(valor)
}

// Comprobación de consistencia: el desglose de Mi campaña, sin las bonificaciones, debe sumar
// la ganancia del perfil — en soles y en los montos adaptados de EC.
if (import.meta.env.DEV) {
  const enEC = (monto: number) => CONFIG.paises.EC.montosAdaptados[monto] ?? Math.round(monto * CONFIG.paises.EC.factor)
  for (const p of Object.values(CONFIG.perfiles)) {
    if (p.gananciaActual === null) continue
    const montos = p.desglose.filter((g) => !g.bonificacion).flatMap((g) => g.lineas.map((linea) => linea.monto))
    const suma = montos.reduce((total, monto) => total + monto, 0)
    if (suma !== p.gananciaActual) {
      console.error(`[config] El desglose de ${p.sigla} suma ${suma} y su ganancia es ${p.gananciaActual}`)
    }
    const sumaEC = montos.reduce((total, monto) => total + enEC(monto), 0)
    if (sumaEC !== enEC(p.gananciaActual)) {
      console.error(`[config] En EC, el desglose de ${p.sigla} suma ${sumaEC} y su ganancia es ${enEC(p.gananciaActual)}`)
    }
  }
  const partes = CONFIG.beneficiosDirectora.flatMap((b) => (b.monto === undefined ? [] : [b.monto]))
  const total = partes.reduce((suma, monto) => suma + monto, 0)
  const totalEC = partes.reduce((suma, monto) => suma + enEC(monto), 0)
  if (total !== CONFIG.gananciaDirectora || totalEC !== enEC(CONFIG.gananciaDirectora)) {
    console.error(`[config] La composición de Directora suma ${total} (EC ${totalEC}) y la cifra de carrera es ${CONFIG.gananciaDirectora}`)
  }
}
