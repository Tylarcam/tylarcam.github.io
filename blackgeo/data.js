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
 *
 * Archive gallery — each `images` entry is { src, caption, credit }. Adding more
 * photos to a site is just appending another entry here; app.js fills the rest of
 * the grid with neutral "archive slot" placeholders so every site reads cohesively.
 *
 * Oral history — each `episode` is an extensible Soundcestral Remembrance record:
 *   status        machine state: "playable" | "on-spotify" | "to-record" | "in-edit"
 *   statusBadge   human-readable badge shown on the card
 *   runtime       display runtime (optional)
 *   audioSrc      hosted audio file; when set, an in-drawer player is rendered
 *   spotifyUrl    standard open.spotify.com/episode/... link; converted to the
 *                 official /embed/ iframe (or set spotifyEmbedUrl directly)
 *   stewardshipNote  community stewardship note kept with every episode
 *   chapters      [{ t: seconds, title }] — drives the scrubber ticks + chapter list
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
      coordinates: [-90.068615, 29.961254],
      era: "1740s – Present",
      eraTag: "Enduring Site",
      themes: ["Cultural Preservation", "Sacred Ground", "Sound"],
      status: "Episode on final pass",
      marker: "forest",
      heroImage: "../assets/Img7_Congo_Square_Nola.jpg",
      heroCaption: "Congo Square · New Orleans — aerial of the circular paving in Louis Armstrong Park.",
      // Archive photographs pulled from the Traversing Spaces site (Congo Square
      // and the Drums and Drones project pages at traversnspaces.com), downloaded
      // locally into assets/gallery/congo-square/. Captions are grounded in what
      // is shown; no dates or credits beyond the project's own are invented.
      images: [
        {
          src: "assets/gallery/congo-square/aerial-dji-10.jpg",
          caption: "Elevated drone view across Congo Square and the surrounding grounds of Louis Armstrong Park, New Orleans.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/aerial-dji-119.jpg",
          caption: "Aerial view of a gathering circle on the grounds at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/aerial-dji-103.jpg",
          caption: "Aerial drone view over the New Orleans skyline near Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/scene-a.jpg",
          caption: "A gathering with tents on the grounds at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/scene-b.jpg",
          caption: "Elevated view of a gathering and tents on the grounds at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/ground-dsc-2371.jpg",
          caption: "The sculpture of figures at Congo Square, Louis Armstrong Park, New Orleans.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/aerial-dji-114.jpg",
          caption: "Bronze relief sculpture of a gathering at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/ceremony-5618.jpg",
          caption: "Sculptural detail of hands and a drum at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/ceremony-5628.jpg",
          caption: "Sculptural detail of a hand resting on a drumhead at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/film-still-75dbcdc3.jpg",
          caption: "The Congo Square historical marker, Louis Armstrong Park, New Orleans.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/aerial-dji-49.jpg",
          caption: "The arched colonnade at the entrance to Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/ground-dsc-2264.jpg",
          caption: "Drummers performing at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/ground-dsc-2290.jpg",
          caption: "Hand drumming at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-4997.jpg",
          caption: "A drummer performing for a seated gathering at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-5021.jpg",
          caption: "A performer in ceremonial dress during drumming at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-5045.jpg",
          caption: "Rope-tuned hand drums lined up for the Drums and Drones project.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-5126.jpg",
          caption: "A djembe drum, from the Drums and Drones project at Congo Square.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-5129.jpg",
          caption: "Close detail of a drum, from the Drums and Drones project.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-5132.jpg",
          caption: "Close detail of a drum's rope tuning and shell, from the Drums and Drones project.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/drums-5046.jpg",
          caption: "Percussion set out on the grounds for the Drums and Drones project.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/congo-square/film-still-8aba0112.jpg",
          caption: "Film still from the Drums and Drones project, New Orleans.",
          credit: "Tylar Campbell",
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
        status: "playable",
        statusBadge: "Episode on final pass · rough cut",
        runtime: "≈ 22 min",
        audioSrc: "../assets/Congo_Square_RoughCut.m4a",
        spotifyUrl: "",
        stewardshipNote:
          "Recorded on site with Mama Sula and returned to the Congo Square community. This is the rough cut shared with her participation; the final pass will carry its protocol labels.",
        chapters: [
          { t: 0, title: "Historical Background and Personal Narrative" },
          { t: 6 * 60 + 18, title: "Intro | Work She Does" },
          { t: 7 * 60 + 31, title: "Sacred Ground" },
          { t: 9 * 60, title: "Consecrated Space" },
          { t: 10 * 60 + 23, title: "Ritual Protections" },
          { t: 12 * 60 + 16, title: "Ancestral Memory" },
          { t: 14 * 60 + 33, title: "Healing Sound" },
          { t: 19 * 60 + 11, title: "Ancestral Resonance" },
          { t: 20 * 60 + 50, title: "Guardianship" },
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
      coordinates: [-86.312743, 32.372092],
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
          caption: "A name at the Memorial: Wes Johnson, Abbeville, AL, February 2, 1937.",
          credit: "EJI Remembrance Project & Tylar Campbell",
        },
        {
          src: "../slides/traversing-spaces/s-09.jpg",
          caption: "The corridor of suspended steel monuments, with a 1937 Anniston Star clipping.",
          credit: "EJI Remembrance Project & Tylar Campbell",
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
        status: "on-spotify",
        statusBadge: "Episode published 2020",
        runtime: "",
        audioSrc: "",
        // Standard open.spotify.com/episode/... link; app.js converts it to the
        // official /embed/episode/ iframe automatically.
        spotifyUrl: "https://open.spotify.com/episode/4shbk4yEiR4tHmeMzLZkWQ",
        stewardshipNote:
          "The inception episode was published in 2020 and lives on Spotify. Streaming is served by Spotify under its own terms.",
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
      coordinates: [-79.051914, 35.913239],
      era: "Antebellum · 1820s–1860s",
      eraTag: "Antebellum",
      themes: ["Oral & Literary", "Heritage Preservation"],
      status: "360° walkthrough done · episode to record",
      marker: "brick",
      heroImage: "../slides/traversing-spaces/s-11.jpg",
      heroCaption: "McCorkle Place and the Haw River, mapped with George Moses Horton's poems.",
      // First image is the existing repo slide; the three that follow are stills
      // pulled from the George Moses Horton VR project page at traversnspaces.com
      // (assets/gallery/mccorkle-place/). Captions preserve the site's own wording.
      images: [
        {
          src: "../slides/traversing-spaces/s-11.jpg",
          caption: "Horton's poems as a map: McCorkle Place and the Haw River, UNC Chapel Hill.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/mccorkle-place/vr-haw-river.jpg",
          caption: "Haw River, North Carolina — a landmark along George Moses Horton's walk to UNC–Chapel Hill, from the Horton VR project.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/mccorkle-place/vr-horton-at-work.jpg",
          caption: "“Horton at Work” — a VR re-enactment of George Moses Horton composing an acrostic poem for a student, shown with the poem text.",
          credit: "Tylar Campbell",
        },
        {
          src: "assets/gallery/mccorkle-place/vr-day-in-the-life.jpg",
          caption: "“A Day in the Life of Horton” — a VR role-playing scene; the Horton avatar (right) is approached with a request for a poem.",
          credit: "Tylar Campbell",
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
        url: "https://kuula.co/post/N9Sv7/collection/7qcrv",
      },
      episode: {
        label: "Episode · McCorkle Place",
        title: "Horton's poems as a map",
        status: "to-record",
        statusBadge: "360° walkthrough done · episode to record",
        runtime: "",
        audioSrc: "",
        spotifyUrl: "",
        stewardshipNote:
          "The 360° walkthrough is complete; the oral-history episode is still to be recorded. Add an audioSrc or Spotify link here once it is ready.",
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
      coordinates: [-91.175925, 30.444036],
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
          credit: "Tylar Campbell",
        },
      ],
      whatIMade:
        "A photogrammetry (3D scan) of the historic hotel. Next: an interactive site bringing together the 3D models, AR, and audio-visual stories.",
      context:
        "Hotel Lincoln in South Baton Rouge is documented here through building-heritage preservation: a photogrammetry capture of the standing structure that anchors an interactive record of the place. The episode weaving together the 3D models and audio-visual stories is currently in edit.",
      nrhp: "",
      quote: null,
      provenance: "Photogrammetry capture by Tylar Campbell.",
      external: {
        label: "Explore Hotel Lincoln (3D scan on Sketchfab)",
        url: "https://skfb.ly/oxBVY",
      },
      episode: {
        label: "Episode · Hotel Lincoln",
        title: "Building heritage of Hotel Lincoln",
        status: "in-edit",
        statusBadge: "Photogrammetry done · episode in edit",
        runtime: "",
        audioSrc: "",
        spotifyUrl: "",
        stewardshipNote:
          "The episode weaving together the 3D models and audio-visual stories is currently in edit. Add an audioSrc or Spotify link here once it is ready.",
        chapters: [],
      },
    },
  ],
};
