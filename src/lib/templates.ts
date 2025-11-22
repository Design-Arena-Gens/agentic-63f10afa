export interface TemplateCategory {
  key: string;
  label: string;
  description: string;
  templates: string[];
}

export const templateCategories: TemplateCategory[] = [
  {
    key: "affirmations",
    label: "Affirmations",
    description: "Positive statements to kickstart the day",
    templates: [
      "I am focused, I am fearless, and I am taking steps that matter today.",
      "Your presence is powerful-share your light generously today.",
      "Breathe in confidence, breathe out doubt. You are enough.",
    ],
  },
  {
    key: "fitness",
    label: "Fitness",
    description: "Micro motivation for movement and strength",
    templates: [
      "Remember: consistency beats intensity. Move your body for 10 minutes right now!",
      "Your body listens to every positive message-tell it we're getting stronger today.",
      "Hydrate, stretch, and set one achievable fitness goal before noon.",
    ],
  },
  {
    key: "yoga",
    label: "Yoga",
    description: "Short cues to encourage mindful practice",
    templates: [
      "Pause for three mindful breaths; let the exhale lengthen and soften your shoulders.",
      "Try a 5-minute sun salutation flow to refresh your energy.",
      "Root through your feet, reach through your crown, and smile into the present moment.",
    ],
  },
  {
    key: "meditation",
    label: "Meditation",
    description: "Grounding reminders for stillness and focus",
    templates: [
      "Close your eyes, inhale for four, pause for four, exhale for six-repeat for five cycles.",
      "Silence your notifications for three minutes and listen only to your heartbeat.",
      "Name three things you're grateful for before you take your next sip of water.",
    ],
  },
  {
    key: "thoughts",
    label: "Thought Provokers",
    description: "Short reflections to spark conversation",
    templates: [
      "Progress is the delicate balance between patience and persistence-where are you today?",
      "When was the last time you truly leaned into curiosity instead of certainty?",
      "Small acts of kindness ripple wider than big plans left undone.",
    ],
  },
  {
    key: "quotes",
    label: "Quotes",
    description: "Concise inspiration borrowed from great minds",
    templates: [
      '"The future depends on what you do today." - Mahatma Gandhi',
      '"The body achieves what the mind believes." - Napoleon Hill',
      '"Quiet the mind, and the soul will speak." - Ma Jaya Sati Bhagavati',
    ],
  },
];
