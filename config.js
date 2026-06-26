/**
 * HeartNote Premium Engine - Master Configuration
 * All content, media, dates, and customization parameters are defined here.
 * Editing index.html is NEVER required.
 */

const CONFIG = {
  // --- Core Identity & Branding ---
  sender: "Aarav",
  receiver: "Ananya",
  relationType: "Soulmate", // e.g., Soulmate, Partner, Fiancée, Wife
  currencySymbol: "₹",
  engineVersion: "1.0.0-Premium",

  // --- Theme & Style Settings ---
  // luxuryPreset: 'rose-gold' | 'champagne' | 'midnight-crimson' | 'emerald-velvet'
  themePreset: "rose-gold",
  customColors: {
    accent: "#E2A4A4",       // Soft luxury pink
    primary: "#1C1917",      // Deep stone/charcoal for premium high contrast
    secondary: "#FDFBF7",    // Ivory warm white
    gold: "#D4AF37",         // Warm champagne gold
    sparkleColor: "rgba(226, 164, 164, 0.4)"
  },

  // --- Cinematic Loader ---
  loader: {
    title: "HEARTNOTE",
    subtitle: "PREMIUM EXPERIENCE ENGINE",
    loadingTexts: [
      "Initializing luxury parameters...",
      "Weaving cinematic timelines...",
      "Calibrating emotional resonance...",
      "Setting the perfect harmony...",
      "Unlocking your custom masterpiece."
    ],
    durationMs: 3500 // Total loader display duration
  },

  // --- Movie Intro Section ---
  intro: {
    title: "A Cinematic Memoir",
    subtitle: "Dedicated to the one who makes time stand still.",
    warningText: "This experience contains music and cinematic transitions. Please turn on your sound.",
    enterButtonText: "Enter the Memoir",
    backgroundVideo: "https://assets.mixkit.co/videos/preview/mixkit-bokeh-lights-of-a-christmas-tree-41846-large.mp4" // High-quality luxury bokeh
  },

  // --- Hero Section ---
  hero: {
    title: "Every Single Heartbeat",
    subtitle: "Led me straight to you.",
    bgImage: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=2070&auto=format&fit=crop", // Elegant soft-focus rose petals
    floatingHeartsCount: 20
  },

  // --- Spotify-Style Music Player ---
  musicPlayer: {
    title: "Our Love Anthem",
    artist: "Aarav & Ananya",
    album: "The Soundtrack of Us",
    coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1000&auto=format&fit=crop", // Vinyl style luxury gold/black
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Smooth instrumental violin/piano
    lyrics: [
      { time: 0, text: "♫ Music is the language of the soul..." },
      { time: 10, text: "Every melody holds a memory of us." },
      { time: 20, text: "I fell in love with you in the quiet moments." },
      { time: 35, text: "No matter where the song goes, I go with you." },
      { time: 50, text: "You are my favorite melody, Ananya. Forever." }
    ]
  },

  // --- Interactive Envelope & Typewriter Letter ---
  envelope: {
    waxSealColor: "#C18C8C",
    sealInitials: "A&A",
    outsideTitle: "A Private Letter for Ananya",
    outsideSubtitle: "Click seal to unlock the unspoken.",
    letter: {
      date: "June 26, 2026",
      greeting: "My Dearest Ananya,",
      paragraphs: [
        "From the moment our paths crossed, my world took on colors I never knew existed. You have this incredible, gentle way of turning ordinary days into cinematic masterpieces just by being in them.",
        "They say love is a choice, but with you, it was an inevitability. Every smile you share, every silent look we exchange, and every conversation we have makes me realize how incredibly lucky I am to walk through life by your side.",
        "This HeartNote is just a tiny window into the depth of what I feel for you. You are my home, my anchor, and my greatest adventure. Thank you for being my constant, my inspiration, and my love.",
        "Forever and always,"
      ],
      closing: "With all my love,",
      signature: "Aarav"
    }
  },

  // --- Memory Counter ---
  counter: {
    startDate: "2023-09-15T18:30:00", // Start of the relationship
    title: "Our Shared Seconds",
    subtitle: "The exact time we have spent loving each other:",
    labels: {
      years: "Years",
      months: "Months",
      days: "Days",
      hours: "Hours",
      minutes: "Mins",
      seconds: "Secs"
    },
    milestoneMessage: "1,015 Days of pure magic & counting. ❤️"
  },

  // --- Timeline ---
  timeline: {
    title: "Our Eternal Journey",
    subtitle: "Tracing the stardust that brought us together",
    milestones: [
      {
        date: "September 15, 2023",
        title: "The First Glimpse",
        description: "Our eyes met in that cozy, rain-swept coffee shop. The entire world fell completely silent, and in that instant, I knew my life was about to change forever.",
        image: "https://images.unsplash.com/photo-1517164850305-99a3e65bb47e?q=80&w=800&auto=format&fit=crop" // Cozy warm aesthetic cafe
      },
      {
        date: "November 03, 2023",
        title: "The First Confession",
        description: "Walking under the canopy of gold autumn leaves, whispering secrets. My heart was pounding as I held your cold hand and told you what you already knew.",
        image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?q=80&w=800&auto=format&fit=crop" // Beautiful autumn walk path
      },
      {
        date: "February 14, 2024",
        title: "Our First Escape",
        description: "A weekend cabin trip under the starlight. We cooked together, burned the dessert, laughed until our lungs hurt, and watched the snow drift outside the window.",
        image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop" // Cabin starlight mountains
      },
      {
        date: "October 30, 2024",
        title: "Adopting Our First plant",
        description: "We named him 'Basil' even though he was a monstera. We promised to water him, forgot for a week, but somehow we both thrived, just like our shared dreams.",
        image: "https://images.unsplash.com/photo-1545241047-6083a3684587?q=80&w=800&auto=format&fit=crop" // Cozy indoor monstera plant
      },
      {
        date: "May 10, 2025",
        title: "The Golden Sunset",
        description: "Standing at the edge of the cliff overlooking the ocean. You rested your head on my shoulder, and the warm breeze felt like a promise of a thousand tomorrows.",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop" // Beautiful ocean golden hour
      }
    ]
  },

  // --- Luxury Photo Gallery ---
  gallery: {
    title: "Captured Affection",
    subtitle: "Glimpses of our stolen moments of pure happiness.",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1464746133101-a2c3f88e0dd9?q=80&w=1000&auto=format&fit=crop",
        caption: "Your laugh is my favorite soundtrack."
      },
      {
        url: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=1000&auto=format&fit=crop",
        caption: "In your arms, I find my absolute sanctuary."
      },
      {
        url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=1000&auto=format&fit=crop",
        caption: "Chasing horizons and coffee aromas with you."
      },
      {
        url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=1000&auto=format&fit=crop",
        caption: "To the moon, the stars, and back again."
      },
      {
        url: "https://images.unsplash.com/photo-1501901642955-9c91f563609a?q=80&w=1000&auto=format&fit=crop",
        caption: "Simple moments made timeless."
      },
      {
        url: "https://images.unsplash.com/photo-1475688621402-4257c812d6db?q=80&w=1000&auto=format&fit=crop",
        caption: "Where you go, my heart will always follow."
      }
    ]
  },

  // --- Video Memories ---
  videoMemories: {
    title: "Cinematic Echoes",
    subtitle: "A digital scrapbook of your gentle presence in motion.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-holding-hands-and-walking-in-a-sunny-park-42416-large.mp4", // Elegant cinematic walk
    quote: "“You are the light by which my spirit's born: you are my sun, my moon, and all my stars.”",
    author: "E.E. Cummings"
  },

  // --- Love Reasons (Bento Grid / Carousel) ---
  reasons: {
    title: "Why I Love You",
    subtitle: "A compilation of the infinite tiny details that make you 'You'.",
    cards: [
      {
        number: "01",
        title: "Your Graceful Kindness",
        description: "The selfless way you treat everyone around you, radiating a quiet warmth that heals hearts without even trying."
      },
      {
        number: "02",
        title: "The Way You Laugh",
        description: "A melody that instantly cures my darkest days. It's genuine, crinkling your nose, and absolutely contagious."
      },
      {
        number: "03",
        title: "Your Unspoken Support",
        description: "Knowing exactly when to offer a silent squeeze of my hand, giving me the courage to conquer anything."
      },
      {
        number: "04",
        title: "The Warmth of Your Hugs",
        description: "How my head fits perfectly into your shoulder, making me feel completely safe, insulated from the chaotic world."
      },
      {
        number: "05",
        title: "Your Beautiful Mind",
        description: "The depth of your thoughts, your passion for small things, and how you see beauty in the most neglected corners."
      },
      {
        number: "06",
        title: "Your Quiet Resilience",
        description: "How gracefully you stand tall during storms, inspiring me to be a better human being every single day."
      }
    ]
  },

  // --- Interactive Gift Box ---
  giftBox: {
    outsideText: "A token of my appreciation rests within.",
    clickToOpenText: "Tap to unwrap",
    giftImage: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop", // Elegant diamond box / flower jewelry
    giftTitle: "An Eternal Token of Love",
    giftDescription: "A customized star named Ananya, registered in the cosmic database, shining bright next to the Ursa Major. Because you are my guiding star."
  },

  // --- Flower Petals & Atmosphere ---
  atmosphere: {
    enableFlowerPetals: true,
    petalCount: 25,
    petalSpeedRange: [1.5, 4.0], // fallback pixel speed per frame
    enableParallax: true
  },

  // --- Proposal Ending ---
  proposal: {
    question: "Will you continue this beautiful journey with me, forever?",
    yesButtonText: "Yes, a thousand times yes! ❤️",
    noButtonText: "No (Wait, try again?)",
    noButtonResponses: [
      "Are you absolutely sure, Ananya?",
      "Please think about Basil the plant!",
      "I'll buy you infinite caramel macchiatos...",
      "What if I make you breakfast in bed every weekend?",
      "Okay, I know you meant to click 'Yes'!"
    ]
  },

  // --- Final Thank-You Screen ---
  thankYou: {
    title: "Thank You, My Love",
    subtitle: "This is just the prologue of our forever.",
    bottomQuote: "“To love and be loved is to feel the sun from both sides.”",
    footerText: "Handcrafted with infinite devotion for Ananya. © 2026"
  }
};

// Export config for ES module usage
export default CONFIG;
