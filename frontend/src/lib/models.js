export const PROVIDERS = {
  GEMINI: 'gemini',
  GROQ: 'groq'
}

export const MODELS = {
  [PROVIDERS.GEMINI]: [
    {
      id: 'gemini-3.1-flash-lite',
      label: 'Gemini 3.1 Flash Lite',
      tag: 'Recommended',
      description: 'Fastest, most cost-efficient'
    },
    {
      id: 'gemini-3.1-flash',
      label: 'Gemini 3.1 Flash',
      tag: null,
      description: 'Balanced speed and quality'
    },
    {
      id: 'gemini-3.1-pro',
      label: 'Gemini 3.1 Pro',
      tag: null,
      description: 'Highest quality, slower'
    }
  ],
  [PROVIDERS.GROQ]: [
    {
      id: 'llama-3.3-70b-versatile',
      label: 'LLaMA 3.3 70B Versatile',
      tag: 'Recommended',
      description: 'Best quality on Groq'
    },
    {
      id: 'llama3-8b-8192',
      label: 'LLaMA 3 8B',
      tag: null,
      description: 'Ultra fast, lightweight'
    },
    {
      id: 'mixtral-8x7b-32768',
      label: 'Mixtral 8x7B',
      tag: null,
      description: 'Strong general purpose'
    }
  ]
}

export const PROVIDER_LABELS = {
  [PROVIDERS.GEMINI]: 'Google AI Studio',
  [PROVIDERS.GROQ]: 'Groq'
}
