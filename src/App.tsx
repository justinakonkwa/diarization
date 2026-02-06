import React, { useState, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GoogleGenAI, Modality, Blob as GenaiBlob, LiveServerMessage } from '@google/genai';
import { DiarizedTurn, LiveTurn } from './types';
import { blobToBase64, encode, decode, decodeAudioData } from './utils';
import { TranscriptViewer } from './components/TranscriptViewer';
import { AudioVisualizer } from './components/AudioVisualizer';
import { Layout } from './components/Layout';
import { LandingPage } from './components/LandingPage';
import { AboutPage } from './components/AboutPage';
import { PricingPage } from './components/PricingPage';
import { generatePDFReport } from './utils/pdfGenerator';
import { generateSRT, generateVTT, downloadFile } from './utils/subtitleExport';
import { useToast } from './components/Toast';
import { LoadingOverlay } from './components/Loader';
import { AuthProvider } from './contexts/AuthContext';
import { FileText, Volume2, FileDown } from 'lucide-react';
import './styles/global.css';

const StudioPage = () => {
    // Navigation State
    const [activeTab, setActiveTab] = useState<'diarization' | 'live' | 'video'>('diarization');

    // Toast & Loading
    const { showToast, ToastContainer } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    // App State
    const [isRecording, setIsRecording] = useState(false);
    const [isLive, setIsLive] = useState(false);
    const [status, setStatus] = useState("Prêt.");
    const [transcript, setTranscript] = useState<DiarizedTurn[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [audioURL, setAudioURL] = useState<string | null>(null);
    const [videoURL, setVideoURL] = useState<string | null>(null);
    const [videoTranscript, setVideoTranscript] = useState<DiarizedTurn[]>([]);
    const [outputLanguage, setOutputLanguage] = useState('français');
    const [isTtsLoading, setIsTtsLoading] = useState(false);
    const [ttsError, setTtsError] = useState<string | null>(null);
    const [videoUrlInput, setVideoUrlInput] = useState('');

    // Visualizer State
    const [activeStream, setActiveStream] = useState<MediaStream | null>(null);

    // Live Translation State
    const [liveTurns, setLiveTurns] = useState<LiveTurn[]>([]);
    const [currentLiveTurn, setCurrentLiveTurn] = useState<LiveTurn | null>(null);
    const currentOriginalTextRef = useRef('');
    const currentTranslatedTextRef = useRef('');

    // Refs
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const liveSessionPromiseRef = useRef<Promise<any> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const audioWorkletNodeRef = useRef<AudioWorkletNode | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);

    const resetAllOutputs = () => {
        setError(null);
        setTtsError(null);
        setLiveTurns([]);
        setCurrentLiveTurn(null);
        setTranscript([]);
        setAudioURL(null);
        setVideoURL(null);
        setVideoTranscript([]);
    };

    // --- Handlers ---

    const handleToggleRecording = async () => {
        resetAllOutputs();

        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
            setActiveStream(null);
            setStatus("Traitement de l'audio...");
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                setActiveStream(stream);

                const mimeType = 'audio/webm;codecs=opus';
                const options = MediaRecorder.isTypeSupported(mimeType) ? { mimeType } : {};

                mediaRecorderRef.current = new MediaRecorder(stream, options);
                const actualMimeType = mediaRecorderRef.current.mimeType;
                audioChunksRef.current = [];

                mediaRecorderRef.current.ondataavailable = (event) => {
                    if (event.data.size > 0) audioChunksRef.current.push(event.data);
                };

                mediaRecorderRef.current.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: actualMimeType });
                    const url = URL.createObjectURL(audioBlob);
                    setAudioURL(url);
                    getDiarizationFromMedia(audioBlob);
                    stream.getTracks().forEach(track => track.stop());
                };

                mediaRecorderRef.current.start();
                setIsRecording(true);
                setStatus("Enregistrement en cours...");
            } catch (err) {
                console.error("Error accessing microphone:", err);
                setError("Impossible d'accéder au microphone. Veuillez vérifier les autorisations.");
                setStatus("Prêt.");
            }
        }
    };

    const getDiarizationFromMedia = async (mediaBlob: Blob, isVideo = false) => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const mediaData = await blobToBase64(mediaBlob);
            const mediaPart = {
                inlineData: {
                    data: mediaData,
                    mimeType: mediaBlob.type,
                },
            };

            const promptInputType = isVideo ? "l'audio de la vidéo" : "l'audio";
            const fullPrompt = `Tu es un expert en diarisation vocale et en traduction bilingue (français ↔ anglais).
🎯 Étape unique :
- Analyse ${promptInputType} fourni
- Identifie jusqu’à 5 interlocuteurs maximum
- Détecte automatiquement la langue parlée (français ou anglais)
- Transcris exactement ce qui est dit
- Traduis immédiatement le texte dans la langue de sortie choisie : ${outputLanguage}
✅ Règles strictes :
- Utiliser uniquement [Speaker 1] à [Speaker 5]
- Une seule phrase par ligne
- Nouvelle ligne pour chaque changement de speaker
- Ne rien ajouter ni inventer
- Pas de commentaires ni résumé
- Le résultat final doit contenir uniquement le texte traduit prêt à afficher`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [{ text: fullPrompt }, mediaPart] },
            });

            const rawText = response.text.trim();
            const turns = rawText.split('\n').filter(line => line.trim() !== '' && line.includes('[Speaker'));

            const parsedTranscript: DiarizedTurn[] = turns.map(turn => {
                const match = turn.match(/\[(Speaker \d+)]\s*(.*)/);
                if (match && match[1] && match[2]) {
                    return { speaker: match[1], text: match[2].trim() };
                }
                return null;
            }).filter((turn): turn is DiarizedTurn => turn !== null);

            const setTargetTranscript = isVideo ? setVideoTranscript : setTranscript;
            const targetName = isVideo ? "vidéo" : "audio";

            if (parsedTranscript.length === 0 && rawText.length > 0) {
                setError("Le format de la réponse de l'IA est inattendu. Affichage du texte brut.");
                setTargetTranscript([{ speaker: 'Réponse brute', text: rawText }]);
            } else if (parsedTranscript.length === 0) {
                setError(`Aucune transcription n'a pu être générée à partir de la ${targetName}.`);
                setTargetTranscript([]);
            } else {
                setTargetTranscript(parsedTranscript);
            }
            setStatus("Prêt.");
        } catch (e) {
            console.error(e);
            setError(`Une erreur est survenue lors de la diarisation de la ${isVideo ? 'vidéo' : 'audio'}. Veuillez réessayer.`);
            setStatus("Prêt.");
        }
    };

    const handleToggleLiveTranslation = async () => {
        resetAllOutputs();

        if (isLive) {
            liveSessionPromiseRef.current?.then(session => session.close());
            liveSessionPromiseRef.current = null;
            mediaStreamRef.current?.getTracks().forEach(track => track.stop());
            audioWorkletNodeRef.current?.disconnect();
            inputAudioContextRef.current?.close();
            setIsLive(false);
            setActiveStream(null);
            setStatus("Prêt.");
            return;
        }

        setIsLive(true);
        currentOriginalTextRef.current = '';
        currentTranslatedTextRef.current = '';
        setStatus("Connexion au service de traduction en direct...");

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            setActiveStream(stream);

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const liveSystemInstruction = `Tu es un traducteur en temps réel. Traduis immédiatement ce que l'utilisateur dit (français ou anglais) en ${outputLanguage}. Ne fournis que le texte traduit, rien d'autre.`;

            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: async () => {
                        setStatus("Connecté. Parlez maintenant...");
                        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

                        try {
                            await inputAudioContextRef.current.audioWorklet.addModule('/audio-processor.js');
                        } catch (e) {
                            console.error("Failed to load audio processor worklet:", e);
                            setError("Erreur lors du chargement du processeur audio.");
                            return;
                        }

                        const source = inputAudioContextRef.current.createMediaStreamSource(stream);
                        const workletNode = new AudioWorkletNode(inputAudioContextRef.current, 'pcm-processor');
                        audioWorkletNodeRef.current = workletNode;

                        workletNode.port.onmessage = (event) => {
                            const int16Data = new Int16Array(event.data);
                            const pcmBlob: GenaiBlob = {
                                data: encode(new Uint8Array(int16Data.buffer)),
                                mimeType: 'audio/pcm;rate=16000',
                            };
                            liveSessionPromiseRef.current?.then(session => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };

                        source.connect(workletNode);
                        workletNode.connect(inputAudioContextRef.current.destination);
                    },
                    onmessage: (message: LiveServerMessage) => {
                        let updated = false;
                        if (message.serverContent?.inputTranscription) {
                            const text = message.serverContent.inputTranscription.text;
                            currentOriginalTextRef.current += text;
                            updated = true;
                        }
                        if (message.serverContent?.outputTranscription) {
                            const text = message.serverContent.outputTranscription.text;
                            currentTranslatedTextRef.current += text;
                            updated = true;
                        }

                        if (updated) {
                            setCurrentLiveTurn({
                                original: currentOriginalTextRef.current,
                                translated: currentTranslatedTextRef.current,
                            });
                        }

                        if (message.serverContent?.turnComplete) {
                            if (currentOriginalTextRef.current || currentTranslatedTextRef.current) {
                                setLiveTurns(prev => [...prev, {
                                    original: currentOriginalTextRef.current,
                                    translated: currentTranslatedTextRef.current,
                                }]);
                            }
                            currentOriginalTextRef.current = '';
                            currentTranslatedTextRef.current = '';
                            setCurrentLiveTurn(null);
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live error:', e);
                        setError("Erreur de connexion avec le service de traduction en direct.");
                        setIsLive(false);
                        setStatus("Prêt.");
                    },
                    onclose: () => {
                        console.log('Live connection closed.');
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    outputAudioTranscription: {},
                    inputAudioTranscription: {},
                    systemInstruction: liveSystemInstruction
                }
            });
            liveSessionPromiseRef.current = sessionPromise;
        } catch (err) {
            console.error("Error accessing microphone for live translation:", err);
            setError("Impossible d'accéder au microphone. Veuillez vérifier les autorisations.");
            setIsLive(false);
            setStatus("Prêt.");
        }
    };

    const handleVideoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            resetAllOutputs();
            const url = URL.createObjectURL(file);
            setVideoURL(url);
            setStatus("Analyse de la vidéo...");
            getDiarizationFromMedia(file, true);
        }
    };

    const handleTranslateFromUrl = async () => {
        const urlInput = videoUrlInput.trim();
        if (!urlInput) {
            setError("Veuillez entrer une URL valide.");
            return;
        }

        if (urlInput.includes('youtube.com') || urlInput.includes('youtu.be')) {
            setError("Les liens YouTube ne peuvent pas être traités directement. Veuillez télécharger la vidéo, puis utilisez le bouton 'Sélectionner un fichier vidéo'.");
            setStatus("Prêt.");
            return;
        }

        resetAllOutputs();
        setStatus("Téléchargement de la vidéo depuis l'URL...");
        setError(null);

        try {
            const response = await fetch(urlInput);
            if (!response.ok) throw new Error(`Erreur de réseau: ${response.statusText}`);
            const videoBlob = await response.blob();
            if (!videoBlob.type.startsWith('video/')) throw new Error("L'URL ne pointe pas vers un type de fichier vidéo valide.");
            const url = URL.createObjectURL(videoBlob);
            setVideoURL(url);
            setStatus("Analyse de la vidéo...");
            getDiarizationFromMedia(videoBlob, true);
        } catch (e) {
            console.error("Error fetching video from URL:", e);
            setError("Impossible de télécharger la vidéo depuis cette URL (CORS).");
            setStatus("Prêt.");
        }
    };

    const handleListenToTranscript = async () => {
        const activeTranscript = transcript.length > 0 ? transcript : videoTranscript;
        if (!activeTranscript.length) return;

        setTtsError(null);
        setIsTtsLoading(true);

        const fullText = activeTranscript.map(turn => turn.text).join('\n');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: fullText }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: outputLanguage === 'français' ? 'Kore' : 'Puck' } } }
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                const outputNode = outputAudioContext.createGain();
                outputNode.connect(outputAudioContext.destination);

                const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                source.start();
            } else {
                throw new Error("Aucune donnée audio reçue de l'API.");
            }
        } catch (err) {
            console.error("TTS Error:", err);
            setTtsError("Erreur lors de la génération de l'audio.");
        } finally {
            setIsTtsLoading(false);
        }
    };

    const isProcessing = status.includes('Traitement') || status.includes('Analyse') || status.includes('Téléchargement');

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="app-header">
                <h1>Naarastudio</h1>
                <p className="subtitle">Traduction & Diarisation Intelligente</p>
            </div>

            <div className="main-grid">
                {/* Sidebar */}
                <div className="glass-panel sidebar" style={{ padding: '1.5rem' }}>
                    <div style={{ flex: 1 }}>
                        <button
                            className={`btn nav-item ${activeTab === 'diarization' ? 'active' : ''}`}
                            onClick={() => setActiveTab('diarization')}
                        >
                            🎙️ Diarisation Audio
                        </button>
                        <button
                            className={`btn nav-item ${activeTab === 'live' ? 'active' : ''}`}
                            onClick={() => setActiveTab('live')}
                        >
                            ⚡ Traduction Live
                        </button>
                        <button
                            className={`btn nav-item ${activeTab === 'video' ? 'active' : ''}`}
                            onClick={() => setActiveTab('video')}
                        >
                            🎥 Analyse Vidéo
                        </button>
                    </div>

                    <div style={{ marginTop: 'auto' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            Langue de sortie
                        </label>
                        <select
                            value={outputLanguage}
                            onChange={(e) => setOutputLanguage(e.target.value)}
                            style={{ width: '100%' }}
                        >
                            <option value="français">Français</option>
                            <option value="anglais">Anglais</option>
                        </select>
                    </div>
                </div>

                {/* Content Area */}
                <div className="content-area">
                    {/* Status Bar */}
                    <div className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="status-badge">
                            <div className={`status-dot ${isRecording || isLive ? 'recording' : 'active'}`} />
                            {status}
                        </div>
                        {error && <div style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</div>}
                    </div>

                    {/* Dynamic Content */}
                    <div className="glass-panel" style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column' }}>

                        {/* Controls Section */}
                        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>

                            {/* Visualizer */}
                            {(activeTab === 'diarization' || activeTab === 'live') && (
                                <AudioVisualizer stream={activeStream} isRecording={isRecording || isLive} />
                            )}

                            {activeTab === 'diarization' && (
                                <button
                                    onClick={handleToggleRecording}
                                    className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
                                    style={{ fontSize: '1.2rem', padding: '1rem 3rem', borderRadius: '50px' }}
                                    disabled={isProcessing}
                                >
                                    {isRecording ? "Arrêter l'enregistrement" : "Démarrer l'enregistrement"}
                                </button>
                            )}

                            {activeTab === 'live' && (
                                <button
                                    onClick={handleToggleLiveTranslation}
                                    className={`btn ${isLive ? 'btn-danger' : 'btn-primary'}`}
                                    style={{ fontSize: '1.2rem', padding: '1rem 3rem', borderRadius: '50px' }}
                                    disabled={isProcessing}
                                >
                                    {isLive ? "Arrêter la session" : "Démarrer le Live"}
                                </button>
                            )}

                            {activeTab === 'video' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '500px', margin: '0 auto' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <input
                                            type="url"
                                            placeholder="URL de la vidéo..."
                                            value={videoUrlInput}
                                            onChange={(e) => setVideoUrlInput(e.target.value)}
                                            style={{ flex: 1 }}
                                        />
                                        <button onClick={handleTranslateFromUrl} className="btn btn-primary" disabled={isProcessing}>
                                            Analyser
                                        </button>
                                    </div>
                                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>- OU -</div>
                                    <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                                        Choisir un fichier
                                        <input type="file" accept="video/*" onChange={handleVideoFileChange} style={{ display: 'none' }} />
                                    </label>
                                </div>
                            )}
                        </div>

                        {/* Media Player (if applicable) */}
                        {(audioURL || videoURL) && (
                            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                                {audioURL && <audio controls src={audioURL} style={{ width: '100%' }} />}
                                {videoURL && <video controls src={videoURL} style={{ width: '100%', maxHeight: '300px', borderRadius: 'var(--radius-md)' }} />}
                            </div>
                        )}

                        {/* Transcript View */}
                        <div style={{ flex: 1, minHeight: '300px' }}>
                            <TranscriptViewer
                                transcript={activeTab === 'video' ? videoTranscript : transcript}
                                liveTurns={liveTurns}
                                currentLiveTurn={currentLiveTurn}
                                isVideo={activeTab === 'video'}
                            />
                        </div>

                        {/* Actions Bar */}
                        {(transcript.length > 0 || videoTranscript.length > 0) && (
                            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button
                                    onClick={() => generatePDFReport(activeTab === 'video' ? videoTranscript : transcript)}
                                    className="btn"
                                    style={{ background: 'rgba(255, 255, 255, 0.1)' }}
                                >
                                    <FileText size={18} /> Télécharger le Rapport
                                </button>
                                <button
                                    onClick={handleListenToTranscript}
                                    className="btn"
                                    disabled={isTtsLoading}
                                >
                                    {isTtsLoading ? "Génération audio..." : <><Volume2 size={18} /> Écouter</>}
                                </button>
                            </div>
                        )}
                        {ttsError && <div style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem', textAlign: 'right' }}>{ttsError}</div>}

                    </div>
                </div>
            </div>
        </div>
    );
};

const App = () => {
    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/studio" element={<StudioPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/about" element={<AboutPage />} />
                </Routes>
            </Layout>
        </Router>
    );
};

export default App;
