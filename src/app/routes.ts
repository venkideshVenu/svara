export const routes = {
  home: {
    path: "/",
    label: "Home",
    icon: "wave",
    title: "Play your first Sa.",
    description: "A beginner’s practice studio for the C-natural bansuri.",
  },
  studio: {
    path: "/studio/",
    label: "Studio",
    icon: "grid",
    title: "Practice room",
    description:
      "Tune in, explore your flute, and build a little practice each day.",
  },
  "live-listen": {
    path: "/live-listen/",
    label: "Live Listen",
    icon: "wave",
    title: "Live Listen",
    description:
      "Play one note at a time to see its swara, pitch accuracy, and fingering.",
  },
  "play-flute": {
    path: "/play-flute/",
    label: "Play Flute",
    title: "Play the flute",
    icon: "play",
    description:
      "Hold a note with your mouse or finger, or use the letter shortcuts. Slide across the notes to play a phrase.",
  },
  lessons: {
    path: "/lessons/",
    label: "Lessons",
    icon: "book",
    title: "Your first lesson",
    description:
      "Take your time. A single clear note is a good place to begin.",
  },
  instrument: {
    path: "/instrument/",
    label: "Instrument",
    icon: "music",
    title: "Your instrument",
    description: "Explore the shape, sound, and fingerings of your bansuri.",
  },
} as const;
export type Route = keyof typeof routes;
export function legacyDestination(hash: string) {
  const id = hash.slice(1);
  return Object.hasOwn(routes, id) ? routes[id as Route].path : null;
}
