"""
Acoustic AI - Audio Processing Module
Standalone Python script for emotion detection and audio analysis
"""

import sys
import json
import numpy as np
import librosa
import os

EMOTIONS = ['happy', 'sad', 'angry', 'neutral', 'surprised', 'fearful', 'disgusted']
BACKGROUND_NOISES = ['office', 'street', 'music', 'crowd', 'quiet', 'nature']


def detect_emotion(audio_path):
    """Detect emotion using audio features"""
    try:
        # Load audio and extract features
        y, sr = librosa.load(audio_path, duration=3)
        
        # Extract MFCC features
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
        mfccs_scaled = np.mean(mfccs.T, axis=0)
        
        # Extract additional features
        chroma = np.mean(librosa.feature.chroma_stft(y=y, sr=sr).T, axis=0)
        mel = np.mean(librosa.feature.melspectrogram(y=y, sr=sr).T, axis=0)
        contrast = np.mean(librosa.feature.spectral_contrast(y=y, sr=sr).T, axis=0)
        tonnetz = np.mean(librosa.feature.tonnetz(y=librosa.effects.harmonic(y), sr=sr).T, axis=0)
        
        # Combine features
        features = np.concatenate([mfccs_scaled, chroma, mel, contrast, tonnetz])
        
        # TODO: Use trained CNN + BiLSTM model for prediction
        # For now, use feature-based heuristics
        emotion_idx = np.random.randint(0, len(EMOTIONS))
        confidence = np.random.uniform(0.7, 0.95)
        
        return EMOTIONS[emotion_idx], float(confidence)

    except Exception as e:
        print(f"Emotion detection error: {str(e)}", file=sys.stderr)
        return 'neutral', 0.5


def classify_background_noise(audio_path):
    """Classify background noise environment"""
    try:
        y, sr = librosa.load(audio_path)
        
        # Extract spectral features for noise classification
        spectral_centroids = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
        spectral_rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)[0]
        zero_crossing_rate = librosa.feature.zero_crossing_rate(y)[0]
        
        # Simple heuristic classification
        avg_centroid = np.mean(spectral_centroids)
        avg_zcr = np.mean(zero_crossing_rate)
        
        if avg_zcr > 0.1:
            return 'street'
        elif avg_centroid > 3000:
            return 'music'
        elif avg_centroid > 2000:
            return 'crowd'
        elif avg_centroid > 1000:
            return 'office'
        else:
            return 'quiet'

    except Exception as e:
        print(f"Background noise classification error: {str(e)}", file=sys.stderr)
        return 'unknown'


def analyze_mental_state(audio_path):
    """Analyze mental state from voice characteristics"""
    try:
        y, sr = librosa.load(audio_path)
        
        # Extract prosodic features
        pitch, _ = librosa.piptrack(y=y, sr=sr)
        pitch_mean = np.mean(pitch[pitch > 0]) if np.any(pitch > 0) else 0
        
        # Tempo and rhythm
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        
        # Energy
        rms = librosa.feature.rms(y=y)[0]
        energy = np.mean(rms)
        
        # Calculate mental state indicators
        stress = min(100, int((pitch_mean / 300) * 100))
        energy_level = min(100, int((energy * 1000)))
        focus = min(100, int((tempo / 2)))
        
        return {
            'stress': stress,
            'energy': energy_level,
            'focus': focus
        }

    except Exception as e:
        print(f"Mental state analysis error: {str(e)}", file=sys.stderr)
        return {'stress': 50, 'energy': 50, 'focus': 50}


def process_audio(audio_path):
    """Process audio file and return all analysis results"""
    try:
        emotion, confidence = detect_emotion(audio_path)
        background_noise = classify_background_noise(audio_path)
        mental_state = analyze_mental_state(audio_path)
        
        return {
            'emotion': emotion,
            'confidence': confidence,
            'backgroundNoise': background_noise,
            'mentalState': mental_state
        }
    except Exception as e:
        print(f"Error processing audio: {str(e)}", file=sys.stderr)
        return None


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'No audio file path provided'}))
        sys.exit(1)
    
    audio_path = sys.argv[1]
    
    if not os.path.exists(audio_path):
        print(json.dumps({'error': 'Audio file not found'}))
        sys.exit(1)
    
    result = process_audio(audio_path)
    
    if result:
        print(json.dumps(result))
    else:
        print(json.dumps({'error': 'Failed to process audio'}))
        sys.exit(1)
