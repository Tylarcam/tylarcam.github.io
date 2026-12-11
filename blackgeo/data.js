/*
 * BlackGEO — site archive data
 * ---------------------------------------------------------------------------
 * Every record below is drawn from real Traversing Spaces material already in
 * this repository (the October 6, 2026 slide deck, the Episode 2 placard, and
 * the repo's local imagery). No historical facts, partners, quotes, or funding
 * claims have been invented. Where a field is uncertain it is left out rather
 * than guessed.
 *
 * Coordinates are [longitude, latitude] (MapLibre order).
 * Image paths are relative so they resolve cleanly from /blackgeo/.
 */
window.BLACKGEO = {
  project: {
    name: "BlackGEO",
    by: "Traversing Spaces",
    tagline: "A community-stewarded map of Black historic sites.",
    thesis:
      "The archive was built to track people who escaped — and to erase where they went. This research follows those routes back through place, sound, and image, and returns them to descendants instead of extracting from them.",
    author: "Tylar Campbell",
    authorRole:
      "PhD Candidate · Simon Fraser University · School of Interactive Arts & Technology (SIAT) · Making Culture Lab",
    subtitle: "Exploring Fugitivity Through Research-Creation",
    keyTerms: [
      {
        term: "Fugitive anthropology",
        note: "Research that follows how Black people expose unjust rule and plan their way to freedom.",
      },
      {
        term: "Research-creation",
        note: "Making things — sound, 360° tours, 3D scans — is part of how the research is done.",
      },
      {
        term: "The podcast as method",
        note: "Listening and recording on site, then returning the episode to the community: the fieldwork itself.",
      },
      {
        term: "Oral-telling as return",
        note: "Passing information down: remembrance of family members through storytelling.",
      },
    ],
    stewardship: [
      "Each site is held with the people it belongs to, not extracted from them. Episodes are recorded on site and returned to descendant communities.",
      "Community oral histories are governed by participant consent. Recordings carry protocol labels and are only published once consent is documented, so playback here stays in a consent-gated preview state.",
      "Record-linking is reviewed by a human: in the companion Trace workflow, a historian approves each link between an ancestry record and a person or place before it is shown.",
    ],
    corridor: {
      label: "Freedom corridor · Chesapeake to Upper Canada",
      stops: ["Philadelphia", "Massachusetts", "Buffalo / Niagara", "Nova Scotia"],
    },
    imageryNote:
      "Cartographic basemap © OpenStreetMap contributors, © CARTO. Satellite imagery: Esri, Vantor, Earthstar Geographics, and the GIS User Community.",
  },

  sites: [
    {
      id: "congo-square",
      name: "Congo Square",
      kind: "dissertation",
      num: 1,
      siteLabel: "Site 01",
      subtitle: "Cultural Preservation",
      city: "New Orleans",
      state: "LA",
      stateName: "Louisiana",
      coordinates: [-90.067466, 29.963687],
      era: "1740s – Present",
      eraTag: "Enduring Site",
      themes: ["Cultural Preservation", "Sacred Ground", "Sound"],
      status: "Episode on final pass",
      marker: "forest",
      heroImage: "../assets/Img7_Congo_Square_Nola.jpg",
      heroCaption: "Congo Square · New Orleans — aerial of the circular paving in Louis Armstrong Park.",
      images: [
        {
          src: "../assets/Congo Square_Ceremony_Drums_And_Drones.jpg",
          caption: "A ceremony circle at Congo Square, photographed by drone for Drums and Drones.",
        },
        {
          src: "../assets/Img7_Congo_Square_Nola.jpg",
          caption: "Aerial view of Congo Square's radiating stonework, Louis Armstrong Park.",
        },
      ],
      whatIMade:
        "Rites-of-passage images and drums. Drums and Drones pairs traditional African American drumming with drone photography and film of Congo Square, New Orleans.",
      context:
        "Historical marker on site: Congo Square is in the vicinity of a spot which Houmas Indians used before the arrival of the French for celebrating their annual corn harvest, and was considered sacred ground. The gathering of enslaved African vendors in Congo Square originated as early as the late 1740s during Louisiana's French colonial period and continued during the Spanish colonial era as one of the city's public markets. By 1803, Congo Square had become famous for the gatherings of enslaved Africans who drummed, danced, sang and traded on Sunday afternoons. By 1819, these gatherings numbered as many as 500 to 600 people. Among the most famous dances were the Bamboula, the Calinda and the Congo. These African cultural expressions gradually developed into Mardi Gras Indian traditions, the Second line, and eventually New Orleans jazz, rhythm and blues.",
      nrhp: "Listed on the National Register of Historic Places, January 28, 1993.",
      quote: {
        text: "Congo Square stands today as a sacred ground. It never has lost its appeal as a sacred ground or its power as a sacred ground.",
        attribution:
          "Mama Sula · Priestess of Mami Wata · Vice President, Congo Square Preservation Society",
      },
      provenance: "Imagery by Tylar Campbell. Oral history recorded with Mama Sula.",
      episode: {
        label: "Episode 2 · Soundcestral Remembrance",
        title: "A conversation with Mama Sula about Congo Square",
        state: "consent-review",
        note: "Oral history on final pass. Playback is held in a consent-gated preview while participant consent is verified.",
        runtime: "≈ 22 min",
        chapters: [
          "Historical Background and Personal Narrative",
          "Intro | Work She Does",
          "Sacred Ground",
          "Consecrated Space",
          "Ritual Protections",
          "Ancestral Memory",
          "Healing Sound",
          "Ancestral Resonance",
          "Guardianship",
        ],
      },
    },

    {
      id: "memorial",
      name: "National Memorial for Peace and Justice",
      kind: "inception",
      num: null,
      siteLabel: "Inception",
      subtitle: "Memory & Memorial",
      city: "Montgomery",
      state: "AL",
      stateName: "Alabama",
      coordinates: [-86.314697, 32.373379],
      era: "Opened 2018",
      eraTag: "Contemporary Memorial",
      themes: ["Memory & Memorial", "Racial Violence"],
      status: "Master's thesis · the inception",
      marker: "inception",
      heroImage: "../slides/traversing-spaces/s-09.jpg",
      heroCaption: "National Memorial for Peace and Justice, Montgomery, Alabama.",
      images: [
        {
          src: "../slides/traversing-spaces/s-02.jpg",
          caption:
            "A name at the Memorial: Wes Johnson, Abbeville, AL, February 2, 1937. Photo credit: EJI Remembrance Project & Tylar Campbell.",
        },
        {
          src: "../slides/traversing-spaces/s-09.jpg",
          caption:
            "The corridor of suspended steel monuments. Photo credit: EJI Remembrance Project & Tylar Campbell.",
        },
      ],
      whatIMade:
        "The inception of the project — a master's thesis beginning from a personal, kin connection to racial violence: Wesley Johnson's name at the Memorial.",
      context:
        "The National Memorial for Peace and Justice opened in Montgomery, Alabama in 2018. This is where Traversing Spaces began: a name encountered at the Memorial — Wes Johnson, Abbeville, Alabama, February 2, 1937 — became the thread for a narrative, multimodal anthropology of Black fugitivity and return.",
      nrhp: "",
      quote: {
        text: "…the body as a medium… to discover seemingly insignificant elements that hold deep meaning.",
        attribution: "Tylar Campbell",
      },
      provenance: "Photo credit: EJI Remembrance Project & Tylar Campbell.",
      contentNote: "Content note: references to historical newspaper coverage of racial violence.",
      episode: {
        label: "Episode · Inception",
        title: "A name at the Memorial",
        state: "published-elsewhere",
        note: "The inception episode was published in 2020. Audio is not hosted in this preview build.",
        runtime: "",
        chapters: [],
      },
    },

    {
      id: "mccorkle-place",
      name: "McCorkle Place",
      kind: "dissertation",
      num: 2,
      siteLabel: "Site 02",
      subtitle: "Oral & Literary Heritage",
      city: "Chapel Hill",
      state: "NC",
      stateName: "North Carolina",
      coordinates: [-79.055837, 35.913219],
      era: "Antebellum · 1820s–1860s",
      eraTag: "Antebellum",
      themes: ["Oral & Literary", "Heritage Preservation"],
      status: "360° walkthrough done · episode to record",
      marker: "brick",
      heroImage: "../slides/traversing-spaces/s-11.jpg",
      heroCaption: "McCorkle Place and the Haw River, mapped with George Moses Horton's poems.",
      images: [
        {
          src: "../slides/traversing-spaces/s-11.jpg",
          caption: "Horton's poems as a map: McCorkle Place and the Haw River, UNC Chapel Hill.",
        },
      ],
      whatIMade:
        "A 360° walkthrough of McCorkle Place with George Moses Horton's poems embedded at the places they name.",
      context:
        "George Moses Horton, an enslaved poet, sold his poetry to students on the campus of the University of North Carolina at McCorkle Place in Chapel Hill. Reading his poetry books surfaced literary details about real places — the Haw River and McCorkle Place — which became the route for a 360° walkthrough that embeds his poems where he wrote and sold them.",
      nrhp: "",
      quote: {
        text: "While reading his poetry books, I found literary details about places — the Haw River, and McCorkle Place, where he sold his poetry on campus at UNC Chapel Hill. I went to those places, then created a 360° walkthrough and embedded his poems.",
        attribution: "Tylar Campbell",
      },
      provenance: "360° walkthrough and poem placements by Tylar Campbell.",
      external: {
        label: "Walk McCorkle Place (360° tour)",
        url: "https://kuula.co/post/N5xQ7/collection/7qcrv",
      },
      episode: {
        label: "Episode · McCorkle Place",
        title: "Horton's poems as a map",
        state: "to-record",
        note: "The 360° walkthrough is complete; the episode is still to be recorded. No audio is available yet.",
        runtime: "",
        chapters: [],
      },
    },

    {
      id: "hotel-lincoln",
      name: "Hotel Lincoln",
      kind: "dissertation",
      num: 3,
      siteLabel: "Site 03",
      subtitle: "Building Heritage Preservation",
      city: "South Baton Rouge",
      state: "LA",
      stateName: "Louisiana",
      coordinates: [-91.183500, 30.437700],
      era: "Jim Crow era · 20th c.",
      eraTag: "Jim Crow · 20th c.",
      themes: ["Building Heritage", "Heritage Preservation"],
      status: "Photogrammetry done · episode in edit",
      marker: "ink",
      heroImage: "../slides/traversing-spaces/s-12.jpg",
      heroCaption: "Photogrammetry mesh of Hotel Lincoln, South Baton Rouge.",
      images: [
        {
          src: "../slides/traversing-spaces/s-12.jpg",
          caption: "A photogrammetry (3D scan) of the historic Hotel Lincoln, South Baton Rouge.",
        },
      ],
      whatIMade:
        "A photogrammetry (3D scan) of the historic hotel. Next: an interactive site bringing together the 3D models, AR, and audio-visual stories.",
      context:
        "Hotel Lincoln in South Baton Rouge is documented here through building-heritage preservation: a photogrammetry capture of the standing structure that anchors an interactive record of the place. The episode weaving together the 3D models and audio-visual stories is currently in edit.",
      nrhp: "",
      quote: null,
      provenance: "Photogrammetry capture by Tylar Campbell.",
      episode: {
        label: "Episode · Hotel Lincoln",
        title: "Building heritage of Hotel Lincoln",
        state: "in-edit",
        note: "The episode is currently in edit. Audio is not yet available for playback.",
        runtime: "",
        chapters: [],
      },
    },
  ],
};
