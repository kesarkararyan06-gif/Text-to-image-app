import { useState } from 'react';
import './index.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [error, setError] = useState(null);

  async function query(data) {
    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
      {
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    const result = await response.blob();
    return result;
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const blob = await query({
        inputs: prompt,
      });
      
      const objectUrl = URL.createObjectURL(blob);
      setImageUrl(objectUrl);
    } catch (err) {
      setError(err.message || 'Failed to generate image. Please check your API token.');
      console.error('Generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>AI Image Studio</h1>
        <p>Turn your imagination into stunning visual art</p>
      </div>

      <div className="input-group">
        <input
          type="text"
          className="prompt-input"
          placeholder="Describe what you want to see (e.g. mystic mountains in 4k)..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleGenerate();
          }}
          disabled={isGenerating}
        />
        <button 
          className="generate-btn" 
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Generate Image'}
        </button>
      </div>

      <div className="content-area">
        {isGenerating ? (
          <div className="loader-container">
            <div className="loader"></div>
            <p style={{ position: 'absolute', marginTop: '6rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Calling Hugging Face API...</p>
          </div>
        ) : error ? (
           <div className="image-display" style={{ borderColor: 'rgba(255, 77, 77, 0.3)' }}>
             <span className="placeholder-text" style={{ color: '#ff4d4d' }}>{error}</span>
           </div>
        ) : imageUrl ? (
           <div className="image-display">
             <img src={imageUrl} alt="Generated output" />
           </div>
        ) : (
           <div className="image-display placeholder">
             <span className="placeholder-text">Your generated art will appear here</span>
           </div>
        )}
      </div>
    </div>
  );
}

export default App;
