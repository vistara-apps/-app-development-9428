import { useState } from 'react';
import { useDream } from '../contexts/DreamContext';
import { interpretDream } from '../lib/openai';
import { 
  Save, 
  Brain, 
  Calendar,
  Tag,
  Heart,
  Link,
  Loader2
} from 'lucide-react';

interface DreamEntryFormProps {
  onSave: () => void;
}

export function DreamEntryForm({ onSave }: DreamEntryFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    rawText: '',
    timestamp: new Date().toISOString().slice(0, 16),
    emotions: [] as string[],
    tags: [] as string[],
    linkedEvents: [] as string[],
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [interpretation, setInterpretation] = useState('');
  const [newEmotion, setNewEmotion] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newEvent, setNewEvent] = useState('');

  const { addDream } = useDream();

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.rawText.trim()) {
      alert('Please fill in both title and dream description');
      return;
    }

    setIsLoading(true);
    try {
      await addDream({
        ...formData,
        interpretedText: interpretation,
      });
      onSave();
    } catch (error) {
      console.error('Error saving dream:', error);
      alert('Failed to save dream. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInterpret = async () => {
    if (!formData.rawText.trim()) {
      alert('Please enter your dream description first');
      return;
    }

    setIsInterpreting(true);
    try {
      const result = await interpretDream(formData.rawText);
      setInterpretation(result);
    } catch (error) {
      console.error('Error interpreting dream:', error);
      alert('Failed to interpret dream. Please try again.');
    } finally {
      setIsInterpreting(false);
    }
  };

  const addToArray = (field: 'emotions' | 'tags' | 'linkedEvents', value: string) => {
    if (value.trim() && !formData[field].includes(value.trim())) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }));
    }
  };

  const removeFromArray = (field: 'emotions' | 'tags' | 'linkedEvents', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-text-primary">Record Your Dream</h1>
        <p className="text-text-secondary">
          Capture your dream while it's fresh in your memory
        </p>
      </div>

      <div className="card p-6 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-primary">
            Dream Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Give your dream a memorable title..."
            className="w-full input-field"
          />
        </div>

        {/* Timestamp */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-primary flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            When did you dream this?
          </label>
          <input
            type="datetime-local"
            value={formData.timestamp}
            onChange={(e) => setFormData(prev => ({ ...prev, timestamp: e.target.value }))}
            className="w-full input-field"
          />
        </div>

        {/* Dream Description */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-primary">
            Dream Description
          </label>
          <textarea
            value={formData.rawText}
            onChange={(e) => setFormData(prev => ({ ...prev, rawText: e.target.value }))}
            placeholder="Describe your dream in as much detail as you can remember..."
            rows={6}
            className="w-full input-field resize-none"
          />
        </div>

        {/* AI Interpretation */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-text-primary flex items-center">
              <Brain className="w-4 h-4 mr-2" />
              AI Interpretation
            </label>
            <button
              onClick={handleInterpret}
              disabled={isInterpreting || !formData.rawText.trim()}
              className="btn-accent text-sm flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isInterpreting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Interpret Dream
                </>
              )}
            </button>
          </div>
          
          {interpretation && (
            <div className="bg-surface/50 rounded-md p-4 border border-surface">
              <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                {interpretation}
              </p>
            </div>
          )}
        </div>

        {/* Emotions */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-text-primary flex items-center">
            <Heart className="w-4 h-4 mr-2" />
            Emotions
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newEmotion}
              onChange={(e) => setNewEmotion(e.target.value)}
              placeholder="Add an emotion..."
              className="flex-1 input-field"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addToArray('emotions', newEmotion);
                  setNewEmotion('');
                }
              }}
            />
            <button
              onClick={() => {
                addToArray('emotions', newEmotion);
                setNewEmotion('');
              }}
              className="btn-primary text-sm"
            >
              Add
            </button>
          </div>
          {formData.emotions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.emotions.map((emotion, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm flex items-center cursor-pointer hover:bg-accent/30"
                  onClick={() => removeFromArray('emotions', index)}
                >
                  {emotion} ×
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-text-primary flex items-center">
            <Tag className="w-4 h-4 mr-2" />
            Tags
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add a tag..."
              className="flex-1 input-field"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addToArray('tags', newTag);
                  setNewTag('');
                }
              }}
            />
            <button
              onClick={() => {
                addToArray('tags', newTag);
                setNewTag('');
              }}
              className="btn-primary text-sm"
            >
              Add
            </button>
          </div>
          {formData.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm flex items-center cursor-pointer hover:bg-primary/30"
                  onClick={() => removeFromArray('tags', index)}
                >
                  {tag} ×
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Linked Events */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-text-primary flex items-center">
            <Link className="w-4 h-4 mr-2" />
            Linked Events
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newEvent}
              onChange={(e) => setNewEvent(e.target.value)}
              placeholder="Connect to a recent life event..."
              className="flex-1 input-field"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addToArray('linkedEvents', newEvent);
                  setNewEvent('');
                }
              }}
            />
            <button
              onClick={() => {
                addToArray('linkedEvents', newEvent);
                setNewEvent('');
              }}
              className="btn-primary text-sm"
            >
              Add
            </button>
          </div>
          {formData.linkedEvents.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.linkedEvents.map((event, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-surface text-text-primary rounded-full text-sm flex items-center cursor-pointer hover:bg-surface/70"
                  onClick={() => removeFromArray('linkedEvents', index)}
                >
                  {event} ×
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={isLoading || !formData.title.trim() || !formData.rawText.trim()}
            className="flex-1 btn-accent flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Dream
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}