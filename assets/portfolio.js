// The reading view and the five walkable rooms share this copy.
// Keep the number of wall inscriptions, tower floors and project cards in sync with the models.
export const about = {
  title: "About me",
  exit: "Back outside",
  entrance: "ABOUT ME",
  motto: "BROKEN, MENDED IN GOLD",
  name: "YODHA",
  who: {
    numeral: "I",
    inscription: "WHO I AM",
    label: "Who I am",
    panel: {
      kicker: "About me",
      title: "Who I am",
      body: "I'm Yodha (they/them). I'm still figuring a lot of things out, and this place is where I keep the pieces. I like making things, asking questions, and staying with a problem until it makes sense.",
    },
  },
  from: {
    numeral: "II",
    inscription: "HOME ON THE MAP",
    label: "Home on the map",
    panel: {
      kicker: "About me",
      title: "Home on the map",
      body: "There’s a little piece of Ohio in this world. The clock on the paintings keeps Copley time. Sail south from the harbour and the snow gives way to streets, trees and the roads around Copley.",
    },
  },
  care: {
    numeral: "III",
    inscription: "WHAT I CARE ABOUT",
    label: "What I care about",
    panel: {
      kicker: "About me",
      title: "What I care about",
      body: "People who are kind when nobody is watching. Things made slowly and with care. Learning out loud, even when it's awkward. Green things growing where it used to be grey.",
    },
  },
  going: {
    numeral: "IV",
    inscription: "WHERE I'M GOING",
    label: "Where I'm going",
    panel: {
      kicker: "About me",
      title: "Where I'm going",
      body: "I don't have it all mapped out, and I'm okay with that. I want to keep building, keep learning, and end up somewhere I'm proud of.",
    },
  },
  hi: {
    numeral: "V",
    inscription: "FIND ME",
    label: "Find me",
    panel: {
      kicker: "About me",
      title: "Find me",
      body: "You can find me on GitHub. The whole world is there, right down to the stitches in the traveller’s scarf.",
      items: [
        {
          label: "Yodha on GitHub",
          href: "https://github.com/ykulk11",
        },
        {
          label: "Explore the source",
          href: "https://github.com/ykulk11/yodha-world",
        },
      ],
    },
  },
  portrait: {
    label: "Look closer",
    panel: {
      kicker: "About me",
      title: "Mended in gold",
      body: "Up close you can see every crack, and the gold holding the pieces together. Step back and it starts to look like me. Most days, that feels about right.",
    },
  },
  book: ["Look closer.", "Follow the seams", "and the lines", "of gold."],
};

export const experience = {
  title: "Experience",
  exit: "Back outside",
  outside: "PLAZA",
  lift: "SKY LIFT",
  reception: "RECEPTION",
  up: "Ride up to Learning",
  back: "Back to the lobby",
  next: ["Learning", "Studio", "What’s next"],
  home: "Lobby",
  timelineBody:
    "The tower is a notebook for this project. Each floor looks at a different part of building this place.",
  floors: [
    {
      name: "Lobby",
      headline: "EXPERIENCE",
      tag: "YODHA",
      object: "RECEPTION",
      lines: [
        ["LEARN", "An eye for motion"],
        ["MAKE", "Building the islands"],
        ["ASK", "Where to go next"],
      ],
      label: "Meet me at reception",
      title: "How I work",
      body: "I like asking the simple question everyone skipped, and staying with a problem until I can explain it to a friend.",
      items: [
        "A question from the pier",
        "How do you show someone where to go without covering the view?",
      ],
    },
    {
      name: "Learning",
      headline: "LEARNING",
      tag: "THE READING ROOM",
      object: "MY NOTEBOOK",
      lines: [
        ["LOOK", "At a distant light"],
        ["WALK", "Towards the pier"],
        ["TURN", "To see the village"],
      ],
      label: "Open my notebook",
      title: "What the camera sees",
      body: "From the water, you can see the whole floating planet. Stand under it and the rings stretch past the edges of the screen. Try walking along the pier, then turning away. The camera changes its angle with you.",
      items: [
        "Perspective and field of view",
        "Framing the same scene on a phone",
      ],
    },
    {
      name: "Studio",
      headline: "STUDIO",
      tag: "THE STUDIO",
      object: "MY DESK",
      lines: [
        ["PLAN", "Island by island"],
        ["BUILD", "A walkable coast"],
        ["TEST", "From the water"],
      ],
      label: "Look through my desk",
      title: "Building a walkable world",
      body: "From far away, the harbour is a row of amber dots. Up close it needs steps, railings and a place to come ashore. The same pier has to work for someone on foot, at the helm or high above the rooftops.",
      items: [
        "JavaScript and Three.js",
        "WebGL lighting, maps and touch controls",
      ],
    },
    {
      name: "What’s next",
      headline: "WHAT’S NEXT",
      tag: "THE SKY GARDEN",
      object: "FIRST DRAFT",
      lines: [
        ["LOOK", "Beyond the dock"],
        ["HEAR", "A first draft"],
        ["KEEP", "What feels right"],
      ],
      label: "See my first draft",
      title: "What’s next",
      body: "I don’t have it all mapped out. One idea is in the listening room. I’d like to put a first rough loop next to the finished track so you can hear what changed.",
      items: [],
    },
  ],
};

export const writing = {
  title: "Writing & projects",
  exit: "Back outside",
  library: "Reading room",
  workshop: "Workshop",
  page: "A bit of wind",
  latest: {
    label: "Read a short piece",
    title: "A bit of wind",
    body: "The boat was still tied up when the red scarf lifted. For a second it pointed straight out to sea. Then the wind dropped, the wool fell back against my coat, and the whole harbour went quiet again.\n\nI untied the boat.",
  },
  essays: {
    label: "Reading room",
    title: "A note on the scarf",
    body: "I write to find out which parts I still can’t explain.\n\nIn the first sentence, only the scarf moves. By the last one, someone has made a decision. The bit in between is the part I keep coming back to.",
  },
  projects: {
    label: "Projects",
    title: "Inside this website",
    body: "Three parts of this world to look for on the way out.",
    cards: [
      ["The traveller", "A cloth scarf that follows the traveller’s movement."],
      ["Island charts", "A map for each level, from the reef to the sky deck."],
      [
        "Sky whale",
        "A moving constellation that carries you over the islands.",
      ],
    ],
  },
  building: {
    label: "On the workbench",
    title: "From painting to pier",
    body: "The lights in the opening paintings sit over places you can visit. Turn a phone sideways and each light has to find its landmark again as the frame changes.",
    items: [
      {
        label: "See how the lights work",
        href: "https://github.com/ykulk11/yodha-world/blob/main/assets/landmarks.js",
      },
    ],
  },
  notes: {
    label: "Notes",
    title: "In the margins",
    body: "I keep a page open for questions I want to come back to.",
    items: [
      {
        label: "What would the village look like from one of the moons?",
      },
      {
        label:
          "How far away can you still recognise a whale by its silhouette?",
      },
      {
        label: "What would I hear if I stood under the island?",
      },
    ],
  },
  code: [
    "const garden = new Roof()",
    "const wind = sample(time)",
    "for (const roof of city) {",
    "  const gust = wind.at(roof)",
    "  roof.spin(gust.speed)",
    "  roof.sway(gust.angle)",
    "}",
    "function sample(t) {",
    "  const x = Math.sin(t / 4)",
    "  return field(x, t)",
    "}",
    "garden.plant(seed)",
    "city.add(garden)",
    "draw(city, camera)",
  ],
};

export const music = {
  title: "Music",
  exit: "Back outside",
  venue: "RESONANCE",
  subtitle: "L I S T E N I N G   R O O M",
  stereo: "STEREO    /    33 ⅓",
  shelves: ["SIDE  A", "SIDE  B"],
  artists: ["Lucy Bedroque", "Che", "Lil Uzi Vert"],
  rotation: {
    title: "On rotation",
    body: "I keep coming back to these two. Sometimes I’ll play the same ten seconds over and over just to hear how the drums come in.",
  },
  grewup: {
    title: "Grew up on",
    body: "I grew up listening to Uzi. I can go years without hearing a song and still know exactly when to come in.",
  },
  booth: {
    title: "The booth",
    body: "This is where I’d put my phone face down and listen to an album all the way through. Take the middle seat. That’s where the bass sounds best.",
  },
  making: {
    title: "Making music",
    body: "I’m saving this spot for something I make. I’d like to put the first rough loop next to the finished track so you can hear what changed.",
  },
  playlist: {
    title: "Walk home",
    body: "I’m putting together a mix for the walk home. How do you pick the last song? The one that gets you to the door, or the one that makes you walk around the block again?",
  },
};

export const sport = {
  title: "Sport & design",
  exit: "Back outside",
  hotspots: {
    court: {
      label: "The court",
      title: "The court",
      body: "Basketball is how I switch my head off after a long day. I pass more than I shoot.",
      kicker: "Sport & design",
    },
    pitch: {
      label: "The pitch",
      title: "The pitch",
      body: "Football was the first sport I loved, mostly in car parks and school yards.",
      kicker: "Sport & design",
    },
    posters: {
      label: "Island colours",
      title: "Island colours",
      body: "Four little studies in colour. There’s gold for the harbour, red for the restaurant at sea, a deep blue for the reef and violet for the tower at night.",
      kicker: "Sport & design",
    },
    arcade: {
      label: "Neon gallery",
      title: "Neon gallery",
      body: "A row of cabinets, a couch, and nowhere to be. These little screens are here for the glow they throw across the floor.",
      kicker: "Sport & design",
    },
    directory: {
      label: "Around the hall",
      title: "Around the hall",
      body: "Stand with your back to the entrance. The basketball court is on the left and the pitch is on the right. The colours of the islands hang near the lounge.",
      kicker: "Sport & design",
    },
  },
  signs: {
    hall: "SPORT & DESIGN",
    arcade: "GALLERY",
    lounge: "LOUNGE",
    favourites: "COLOURS",
    court: "COURT",
    pitch: "PITCH",
    bar: "FUEL BAR",
    fame: "THE CLUB",
    exit: "EXIT",
    lockers: "LOCKERS",
    wayLeft: "‹  COURT   ·   GALLERY",
    wayRight: "PITCH   ·   DIRECTORY  ›",
    directory: "DIRECTORY",
  },
  arcadeTitles: [
    "AURORA",
    "HARBOUR",
    "LAMPLIGHT",
    "HIGH TIDE",
    "AT SEA",
    "DEEP BLUE",
    "CORAL",
    "SKY DECK",
    "LANTERNS",
    "STARLIGHT",
  ],
  favourites: ["WINTER", "BARATIE", "BLUE", "HEAVENS"],
  ticker: ["SPORT & DESIGN", "THE COURT", "THE PITCH", "HALO CLUB"],
  banners: [
    {
      big: "YK",
      small: "SPORT & DESIGN",
      bg: "#c6ff3d",
      fg: "#0b0e16",
    },
    {
      big: "OH",
      small: "COPLEY",
      bg: "#10141d",
      fg: "#c6ff3d",
    },
    {
      big: "SEA",
      small: "BARATIE",
      bg: "#eef1f6",
      fg: "#0b0e16",
    },
    {
      big: "HALO",
      small: "THE CLUB",
      bg: "#151a26",
      fg: "#eef1f6",
    },
    {
      big: "AIR",
      small: "SKY DECK",
      bg: "#1b202c",
      fg: "#c6ff3d",
    },
    {
      big: "FC",
      small: "THE PITCH",
      bg: "#c6ff3d",
      fg: "#0b0e16",
    },
    {
      big: "ICE",
      small: "HARBOUR",
      bg: "#10141d",
      fg: "#eef1f6",
    },
    {
      big: "Y K",
      small: "NEON GALLERY",
      bg: "#eef1f6",
      fg: "#0b0e16",
    },
    {
      big: "NO",
      small: "RUSH",
      bg: "#151a26",
      fg: "#c6ff3d",
    },
    {
      big: "FIN",
      small: "GRAND BLUE",
      bg: "#c6ff3d",
      fg: "#0b0e16",
    },
  ],
};
