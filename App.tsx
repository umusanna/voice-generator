
import React, { useState } from 'react';
import { generateSpeech } from './services/geminiService';
import { VoiceCategory, Gender, VoiceProfile } from './types';
import { Button } from './components/Button';
import { Visualizer } from './components/Visualizer';

// Icons
const PlayIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>;
const PauseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>;
const MicIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
const BookIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>;

// Voice Profiles Definition
const VOICE_PROFILES: VoiceProfile[] = [
  // Educational Profiles
  {
    id: 'edu-engaging',
    name: 'Engaging Teacher',
    category: VoiceCategory.EDUCATIONAL,
    description: 'Clear, conversational, and enthusiastic. Keeps students interested.',
    instruction: 'Adopt the persona of an Engaging Teacher. Speak with a clear, standard British (RP) accent. Tone: Professional but conversational, enthusiastic, and approachable. Enunciate clearly.'
  },
  {
    id: 'edu-authoritative',
    name: 'Authoritative Lecturer',
    category: VoiceCategory.EDUCATIONAL,
    description: 'Commanding, expert, and steady. Best for formal instruction.',
    instruction: 'Adopt the persona of an Authoritative Lecturer. Speak with a refined British accent. Tone: Commanding, expert, steady, and firm. Convey deep knowledge and control.'
  },
  {
    id: 'edu-warm',
    name: 'Warm Narrator',
    category: VoiceCategory.EDUCATIONAL,
    description: 'Soft, supportive, and kind. Creates a safe learning environment.',
    instruction: 'Adopt the persona of a Warm Narrator. Speak with a gentle British accent. Tone: Soft, supportive, kind, and patient. Create a safe and encouraging listening experience.'
  },
  // Advertising Profiles
  {
    id: 'ad-friendly',
    name: 'Friendly Conversationalist',
    category: VoiceCategory.ADVERTISING,
    description: 'Relatable and authentic. Like talking to a friend.',
    instruction: 'Adopt the persona of a Friendly Conversationalist. Speak with a modern, natural British accent. Tone: Relatable, authentic, casual, and "not salesy". Avoid overly dramatic delivery.'
  },
  {
    id: 'ad-urgent',
    name: 'Urgent Promoter',
    category: VoiceCategory.ADVERTISING,
    description: 'High energy, fast-paced, and punchy. Drives action.',
    instruction: 'Adopt the persona of an Urgent Promoter. Speak with an energetic British accent. Tone: Dynamic, fast-paced, upbeat, and persuasive. Create a sense of excitement and urgency.'
  },
  {
    id: 'ad-luxury',
    name: 'Luxury Announcer',
    category: VoiceCategory.ADVERTISING,
    description: 'Sophisticated, smooth, and exclusive.',
    instruction: 'Adopt the persona of a Luxury Announcer. Speak with a polished, deep, and smooth British accent. Tone: Sophisticated, exclusive, resonant, and calm.'
  },
  {
    id: 'ad-empathetic',
    name: 'Empathetic Storyteller',
    category: VoiceCategory.ADVERTISING,
    description: 'Emotional, connecting, and heartfelt.',
    instruction: 'Adopt the persona of an Empathetic Storyteller. Speak with a warm, emotional British accent. Tone: Caring, soft, heartfelt, and touching. Focus on emotional connection.'
  }
];

// Available Voice Actors
const ACTORS = [
  { id: 'Kore', name: 'Kore', gender: Gender.FEMALE, traits: 'Balanced, Professional' },
  { id: 'Zephyr', name: 'Zephyr', gender: Gender.FEMALE, traits: 'Soft, Gentle' },
  { id: 'Fenrir', name: 'Fenrir', gender: Gender.MALE, traits: 'Deep, Authoritative' },
  { id: 'Puck', name: 'Puck', gender: Gender.MALE, traits: 'Conversational, Neutral' },
  { id: 'Charon', name: 'Charon', gender: Gender.MALE, traits: 'Very Deep, Resonant' },
  { id: 'Orus', name: 'Orus', gender: Gender.MALE, traits: 'Confident, Steady' },
];

function App() {
  const [text, setText] = useState('');
  const [pronunciationGuide, setPronunciationGuide] = useState('');
  const [category, setCategory] = useState<VoiceCategory>(VoiceCategory.EDUCATIONAL);
  const [selectedProfile, setSelectedProfile] = useState<VoiceProfile>(VOICE_PROFILES[0]);
  const [voiceName, setVoiceName] = useState<string>('Kore');
  
  // Customization State
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(0);
  const [intonation, setIntonation] = useState(5);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filter profiles based on category
  const activeProfiles = VOICE_PROFILES.filter(p => p.category === category);

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("Please enter some text to generate audio.");
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    setIsPlaying(false);
    setAudioBuffer(null);
    
    try {
      const result = await generateSpeech({
        text,
        profile: selectedProfile,
        voiceName,
        speed,
        pitch,
        intonation,
        pronunciationGuide
      });
      setAudioBuffer(result.buffer);
      setBlobUrl(result.blobUrl);
    } catch (err) {
      console.error(err);
      setError("Failed to generate audio. Please check your text or API configuration.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (blobUrl) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `britspeak-${selectedProfile.id}-${voiceName}-${Date.now()}.wav`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-noble-gold selection:text-oxford-blue pb-24">
      {/* Header */}
      <header className="bg-oxford-blue border-b border-slate-800 py-6">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-noble-gold to-yellow-600 flex items-center justify-center text-oxford-blue shadow-lg shadow-yellow-900/20">
              <MicIcon />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-slate-100 tracking-tight">BritSpeak AI</h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-medium">Premium British Voiceovers</p>
            </div>
          </div>
          <div className="hidden md:block text-sm text-slate-500">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        
        {/* Main Interface Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Category Selection */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">Voice Category</h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  onClick={() => {
                    setCategory(VoiceCategory.EDUCATIONAL);
                    setSelectedProfile(VOICE_PROFILES.find(p => p.category === VoiceCategory.EDUCATIONAL) || VOICE_PROFILES[0]);
                  }}
                  className={`py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                    category === VoiceCategory.EDUCATIONAL 
                    ? 'bg-royal-blue text-white shadow-lg ring-1 ring-blue-400' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  Educational
                </button>
                <button
                   onClick={() => {
                     setCategory(VoiceCategory.ADVERTISING);
                     setSelectedProfile(VOICE_PROFILES.find(p => p.category === VoiceCategory.ADVERTISING) || VOICE_PROFILES[0]);
                   }}
                   className={`py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                     category === VoiceCategory.ADVERTISING 
                     ? 'bg-noble-gold text-oxford-blue shadow-lg ring-1 ring-yellow-300' 
                     : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                   }`}
                >
                  Advertising
                </button>
              </div>

              {/* Profiles Grid */}
              <div className="space-y-3 animate-fadeIn">
                <label className="text-sm text-slate-300 font-medium">Select Profile</label>
                <div className="space-y-2">
                  {activeProfiles.map(profile => (
                    <button
                      key={profile.id}
                      onClick={() => setSelectedProfile(profile)}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        selectedProfile.id === profile.id
                        ? 'border-noble-gold bg-noble-gold/10'
                        : 'border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      <div className={`font-semibold text-sm ${selectedProfile.id === profile.id ? 'text-noble-gold' : 'text-slate-200'}`}>
                        {profile.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {profile.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

             {/* Voice Actor Selection */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
               <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">Voice Actor</h3>
               <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                 {ACTORS.map(actor => (
                   <button
                     key={actor.id}
                     onClick={() => setVoiceName(actor.name)}
                     className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                       voiceName === actor.name
                       ? 'border-noble-gold bg-slate-800 shadow-md ring-1 ring-yellow-900/30'
                       : 'border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                     }`}
                   >
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-serif text-sm font-bold mb-1 ${
                       actor.gender === Gender.FEMALE ? 'bg-pink-900/40 text-pink-200' : 'bg-blue-900/40 text-blue-200'
                     }`}>
                       {actor.name[0]}
                     </div>
                     <span className={`text-xs font-semibold ${voiceName === actor.name ? 'text-white' : 'text-slate-300'}`}>
                       {actor.name}
                     </span>
                     <span className={`text-[10px] font-medium uppercase tracking-wide ${
                        actor.gender === Gender.FEMALE ? 'text-pink-300/70' : 'text-blue-300/70'
                     }`}>
                        {actor.gender}
                     </span>
                     <span className="text-[10px] text-slate-500 text-center leading-tight">
                       {actor.traits}
                     </span>
                   </button>
                 ))}
               </div>
            </div>

            {/* Customization Panel */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <SettingsIcon />
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Customization</h3>
              </div>
              
              <div className="space-y-6">
                {/* Speed Slider */}
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-400">Speed</span>
                    <span className="text-noble-gold font-mono">{speed}x</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="2.0" 
                    step="0.1" 
                    value={speed} 
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-noble-gold"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    <span>Slow</span>
                    <span>Normal</span>
                    <span>Fast</span>
                  </div>
                </div>

                {/* Pitch Slider */}
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-400">Pitch</span>
                    <span className="text-noble-gold font-mono">{pitch > 0 ? `+${pitch}` : pitch}</span>
                  </div>
                  <input 
                    type="range" 
                    min="-5" 
                    max="5" 
                    step="1" 
                    value={pitch} 
                    onChange={(e) => setPitch(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-noble-gold"
                  />
                   <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    <span>Low</span>
                    <span>Normal</span>
                    <span>High</span>
                  </div>
                </div>

                {/* Intonation Slider */}
                 <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-400">Intonation</span>
                    <span className="text-noble-gold font-mono">{intonation}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="10" 
                    step="1" 
                    value={intonation} 
                    onChange={(e) => setIntonation(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-noble-gold"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    <span>Flat</span>
                    <span>Expressive</span>
                  </div>
                </div>

                <div className="pt-2">
                    <button 
                        onClick={() => { setSpeed(1.0); setPitch(0); setIntonation(5); }}
                        className="text-xs text-slate-500 hover:text-slate-300 underline"
                    >
                        Reset to Defaults
                    </button>
                </div>
              </div>
            </div>

          </div>

          {/* Editor Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Text Input Area */}
            <div className="bg-slate-900 p-1 rounded-2xl border border-slate-800 shadow-xl flex flex-col min-h-[400px]">
              <div className="bg-slate-800/50 px-4 py-2 rounded-t-xl border-b border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Script Editor</span>
                <span className="text-xs text-slate-500">{text.length} chars</span>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Enter your ${category === VoiceCategory.EDUCATIONAL ? 'educational' : 'advertising'} script here...`}
                className="flex-1 w-full bg-transparent text-slate-200 p-6 resize-none focus:outline-none text-lg font-light leading-relaxed placeholder:text-slate-600"
              />
            </div>

            {/* Pronunciation Guide Section */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
               <div className="flex items-center gap-2 mb-3">
                <BookIcon />
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Pronunciation Guide (Optional)</h3>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Specify how difficult words should be pronounced. Format: <span className="text-slate-400">Word: Phonetic-Spelling</span>
              </p>
              <textarea
                value={pronunciationGuide}
                onChange={(e) => setPronunciationGuide(e.target.value)}
                placeholder="e.g.&#10;Winchester: Win-chess-ter&#10;Data: Day-ta"
                className="w-full bg-slate-950/50 text-slate-300 p-4 rounded-xl border border-slate-700/50 focus:border-noble-gold/50 focus:ring-1 focus:ring-noble-gold/20 focus:outline-none text-sm resize-y h-32 placeholder:text-slate-600"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-900/20 border border-red-900/50 text-red-200 p-4 rounded-xl text-sm flex items-center gap-2 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                {error}
              </div>
            )}

            {/* Visualizer & Player */}
            {audioBuffer && (
               <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl animate-fadeIn">
                 <div className="flex items-center justify-between mb-4">
                   <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Audio Preview</h3>
                   <div className="flex items-center gap-2">
                    <span className="text-xs text-noble-gold bg-noble-gold/10 px-2 py-0.5 rounded border border-noble-gold/20">{selectedProfile.name} • {voiceName}</span>
                    <span className="text-xs text-slate-500 font-mono">24kHz • WAV</span>
                   </div>
                 </div>
                 
                 <Visualizer 
                    audioBuffer={audioBuffer} 
                    isPlaying={isPlaying} 
                    onEnded={() => setIsPlaying(false)}
                 />

                 <div className="flex gap-4 mt-6">
                   <Button 
                      variant="primary" 
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="flex-1"
                    >
                      {isPlaying ? <><PauseIcon /> Pause</> : <><PlayIcon /> Play Audio</>}
                   </Button>
                   <Button variant="outline" onClick={handleDownload}>
                      <DownloadIcon /> Download WAV
                   </Button>
                 </div>
               </div>
            )}

          </div>
        </div>
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-slate-800 p-4 z-50">
        <div className="container mx-auto max-w-5xl flex items-center justify-between gap-4">
          <div className="hidden sm:block">
            <p className="text-sm text-slate-300 font-medium">Ready to generate?</p>
            <p className="text-xs text-slate-500">
               Profile: <span className="text-noble-gold">{selectedProfile.name}</span> <span className="mx-1">•</span> Actor: <span className="text-slate-300">{voiceName}</span>
            </p>
          </div>
          <Button 
            variant="primary" 
            onClick={handleGenerate} 
            disabled={isGenerating || !text}
            className={`w-full sm:w-auto min-w-[200px] ${isGenerating ? 'opacity-80' : ''}`}
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-oxford-blue" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              "Generate Voiceover"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default App;
