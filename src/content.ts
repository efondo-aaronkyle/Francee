export type NoteStyle = "large" | "hand" | "quiet";
export type ArtTone = "twilight" | "bloom" | "shadow" | "spark" | "dusk" | "paper";

export interface GalleryItem {
  /** Put your photo inside /public/photos/ (e.g. "/photos/1.jpg"). Leave "" to show the custom fine-art frame. */
  src: string;
  alt: string;
  caption: string;
  tone: ArtTone;
}

export const CONTENT = {
  tabTitle: "I love you",
  recipientName: "Pransi",
  senderName: "Aawon",
  targetYear: 2027,

  meta: {
    description: "A little something for you before 2027 starts.",
    ogDescription: "A small New Year note made for you.",
  },

  chapters: [
    { id: "story", label: "Intro", dark: false },
    { id: "little-things", label: "About you", dark: false },
    { id: "space", label: "Moments", dark: false },
    { id: "letter", label: "The letter", dark: false },
    { id: "buildup", label: "2027", dark: true },
  ],

  music: {
    /** Optional local MP3 override in /public/music/song.mp3. Leave "" to use YouTube playback below. */
    src: "",
    /** YouTube track ID (https://www.youtube.com/watch?v=2tHes1FQfwU — Ed Sheeran - Tenerife Sea) */
    youtubeId: "2tHes1FQfwU",
    /** Start timestamp in seconds (adjust anytime if you want to jump straight to a later second). */
    youtubeStartSeconds: 0,
    trackTitle: "Tenerife Sea · Ed Sheeran",
    highlightLines: [
      "Should this be the last thing I see,",
      "I want you to know it's enough for me.",
    ],
    labelOn: "sound on",
    labelOff: "sound off",
    ariaTurnOff: "Turn the sound off",
    ariaTurnOn: "Turn the sound on",
  },

  opening: {
    ariaLabel: "Opening",
    label: "A LITTLE SOMETHING FOR 2027",
    name: "Pransi,",
    sub: "Simpleng New Year surprise para sayo, thank you for 2026.",
    button: "Open your letter",
    signature: "from Aawon ♡",
  },

  story: {
    title: [
      { text: "Before this year" },
      { text: "ends, may gusto" },
      { text: "akong sabihin.", em: true },
    ],
    lines: [
      "Ang bilis natapos ng 2026, pero some moments really stayed with me.",
      "Isa ka talaga sa best parts ng year ko, and before 2027 starts, gusto ko lang ma-feel mo how much I appreciate you.",
    ],
    aside: "scroll down, Pransi ♡",
    scrollHint: "scroll ka lang",
  },

  notes: {
    title: [
      { text: "Things I always" },
      { text: "appreciate", em: true },
      { text: "about you." },
    ],
    items: [
      {
        style: "large" as NoteStyle,
        text: "Yung comfort kapag kasama kita, kahit walang big plans, nagiging favorite part na agad ng week ko.",
      },
      {
        style: "hand" as NoteStyle,
        text: "Kung paano mo ako napapatawa kahit sa mga pinaka-random na hirit mo.",
      },
      {
        style: "quiet" as NoteStyle,
        text: "Yung energy mo tuwing may bagong kwento ka, or kapag masaya ka sa fave food mo.",
      },
      {
        style: "large" as NoteStyle,
        text: "Kung paano mo binibigay yung best mo kahit pagod ka na, sobrang nakaka-proud ka palagi.",
      },
      {
        style: "hand" as NoteStyle,
        text: "Kahit normal na araw lang, nagiging mas okay agad kapag kausap na kita.",
      },
      {
        style: "quiet" as NoteStyle,
        text: "At yung pagiging genuine at mabait mo as a person, sobrang grateful ako na hanggang 2027, nandiyan ka pa rin.",
      },
    ],
  },

  gallery: {
    title: [
      { text: "My favorite" },
      { text: "moments of you.", em: true },
    ],
    centerTitle: "Moments ♡",
    centerHint: "drag to spin · tap a photo",
    closeLabel: "Close memory",
    prevLabel: "Previous photo",
    nextLabel: "Next photo",
    note: "From random snaps to food dates, ang dami kong favorite memories with you, and excited na ako for more this 2027.",
    photos: [
      {
        src: "/photos/1.jpg",
        alt: "Pransi in her graduation toga holding a pink and white bouquet at night",
        caption: "her proudest night, so proud of you always ♡",
        tone: "twilight",
      },
      {
        src: "/photos/2.jpg",
        alt: "Candid photo of Pransi smiling softly while checking her phone in a cozy cafe",
        caption: "her resting bitch face, grabeng face card yan!",
        tone: "bloom",
      },
      {
        src: "/photos/3.jpg",
        alt: "Playful photo of Pransi sticking her tongue out with Aawon in the mirror behind her",
        caption: "her goofy side that always makes me smile.",
        tone: "shadow",
      },
      {
        src: "/photos/4.jpg",
        alt: "Pransi in glasses and a red sweater blowing on steaming soup at Eat Fresh",
        caption: "her favorite laksa at Eat Fresh.",
        tone: "spark",
      },
      {
        src: "/photos/5.jpg",
        alt: "Pransi holding an iced matcha latte with a cute pout at a cozy cafe",
        caption: "her fave matcha banana pudding!",
        tone: "dusk",
      },
      {
        src: "/photos/6.jpg",
        alt: "Two-shot Polaroid print of Pransi smiling with a camera and making a cute pout",
        caption: "her grad photobooth, very pretty in every pose!",
        tone: "paper",
      },
    ] as GalleryItem[],
  },

  letter: {
    kicker: "a note for 2027",
    salutation: "Pransi,",
    paragraphs: [
      "Minsan nakakagulat pa rin isipin na 2 years na pala. Ang dami nang nagbago since we started talking, pero somehow ikaw pa rin yung taong laging ang gaan kausap at ang saya kasama.",
      "Seeing everything you went through and achieved this 2026, from the tiring days hanggang sa mga moments na sobrang deserve mong i-celebrate, made me even more proud of the person you're becoming. Thank you for letting me be around for those memories, kahit sa mga simpleng food trip, matcha runs, o random late night kwentuhan lang.",
      "After two years, walang nagbago sa intentions ko for you. Still sincere, still patient, and still grateful every single time I get to spend time with you. Walang madalian, I just genuinely appreciate having you in my life.",
      "Para sa 2027, wish ko lang na maging kinder ang taon na ito sayo. Sana palagi kang may peace of mind, good health, genuine laughs, and everything your heart is hoping for. Wherever this year takes you, nandito lang ako palagi.",
      "Cheers to another year with you, Pransi...",
    ],
    closing: "Here for you always,",
    signature: "Aawon",
  },

  buildup: {
    srTitle: "New Year 2027",
    badge: "JANUARY 1 · 2027",
    first: "It's finally 2027,",
    second: "ready na for a fresh chapter, Pransi?",
    button: "Continue",
  },

  finale: {
    to: "Pransi,",
    greeting: ["Happy New Year", "2027."],
    support:
      "Sana maging light, gentle, and full of happy moments ang 2027 for someone as kind-hearted as you. Thank you for being one of the best parts of my year.",
    openWishButton: "One last thing ♡",
    toLetterButton: "Back to the letter",
    celebration: {
      eyebrow: "MY THREE WISHES FOR YOU IN 2027",
      headline: "Happy New Year, Pransi ♡",
      wishes: [
        {
          numeral: "I",
          text: "Peace of mind sa mga heavy days mo, at genuine happiness sa mga tahimik na araw.",
        },
        {
          numeral: "II",
          text: "Lahat ng dreams at prayers na pinaghihirapan mo, sana unti-unti nang magkatotoo.",
        },
        {
          numeral: "III",
          text: "Mas marami pang food trips, matcha runs, random laughs, at good memories kasama ka this 2027.",
        },
      ],
      signature: "Always cheering for you, Aawon ♡",
      replay: "Replay the sparks",
      toLetter: "Back to the letter",
    },
  },

  footer: {
    line: "Here's to 2027 with you, Pransi ♡",
    copyright: "© Aawon",
    restart: "Read from the top",
  },
} as const;
