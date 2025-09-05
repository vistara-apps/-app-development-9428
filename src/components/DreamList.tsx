import { useState } from 'react';
import { useDream } from '../contexts/DreamContext';
import { format } from 'date-fns';
import { 
  Search, 
  Filter, 
  Calendar,
  Brain,
  Tag,
  Heart,
  Moon,
  Trash2,
  Eye
} from 'lucide-react';

export function DreamList() {
  const { dreams, isLoading, deleteDream } = useDream();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDream, setSelectedDream] = useState<string | null>(null);
  const [filterBy, setFilterBy] = useState<'all' | 'interpreted' | 'uninterpreted'>('all');

  const filteredDreams = dreams.filter(dream => {
    const matchesSearch = dream.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dream.rawText.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterBy === 'all' ||
                         (filterBy === 'interpreted' && dream.interpretedText) ||
                         (filterBy === 'uninterpreted' && !dream.interpretedText);

    return matchesSearch && matchesFilter;
  });

  const handleDelete = async (dreamId: string) => {
    if (window.confirm('Are you sure you want to delete this dream?')) {
      await deleteDream(dreamId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse-slow">
          <Moon className="w-12 h-12 text-accent" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-text-primary">My Dreams</h1>
        <p className="text-text-secondary">
          Explore your dream journal and discover patterns
        </p>
      </div>

      {/* Search and Filter */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search your dreams..."
              className="w-full pl-10 input-field"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as any)}
              className="pl-10 pr-8 input-field appearance-none bg-surface"
            >
              <option value="all">All Dreams</option>
              <option value="interpreted">Interpreted</option>
              <option value="uninterpreted">Uninterpreted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dreams List */}
      <div className="space-y-4">
        {filteredDreams.length > 0 ? (
          filteredDreams.map((dream) => (
            <DreamCard
              key={dream.id}
              dream={dream}
              isExpanded={selectedDream === dream.id}
              onToggle={() => setSelectedDream(selectedDream === dream.id ? null : dream.id)}
              onDelete={() => handleDelete(dream.id)}
            />
          ))
        ) : (
          <div className="card p-12 text-center">
            <Moon className="w-16 h-16 mx-auto mb-4 text-text-secondary opacity-50" />
            <h3 className="text-lg font-medium text-text-primary mb-2">No dreams found</h3>
            <p className="text-text-secondary">
              {searchTerm ? 'Try adjusting your search terms' : 'Start recording your dreams to see them here'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DreamCard({ 
  dream, 
  isExpanded, 
  onToggle, 
  onDelete 
}: {
  dream: any;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="card p-6 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-text-primary">{dream.title}</h3>
          <div className="flex items-center space-x-4 mt-1 text-sm text-text-secondary">
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              {format(new Date(dream.timestamp), "MMM dd, yyyy 'at' hh:mm a")}
            </span>
            {dream.interpretedText && (
              <span className="flex items-center text-accent">
                <Brain className="w-4 h-4 mr-1" />
                Interpreted
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onToggle}
            className="p-2 hover:bg-surface rounded-md transition-colors duration-200"
            title={isExpanded ? "Collapse" : "Expand"}
          >
            <Eye className="w-4 h-4 text-text-secondary" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 hover:bg-red-500/20 text-red-400 rounded-md transition-colors duration-200"
            title="Delete dream"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Preview */}
      {!isExpanded && (
        <p className="text-text-secondary line-clamp-2">
          {dream.rawText.substring(0, 150)}...
        </p>
      )}

      {/* Expanded Content */}
      {isExpanded && (
        <div className="space-y-4 animate-slide-up">
          <div>
            <h4 className="font-medium text-text-primary mb-2">Dream Description</h4>
            <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
              {dream.rawText}
            </p>
          </div>

          {dream.interpretedText && (
            <div>
              <h4 className="font-medium text-text-primary mb-2 flex items-center">
                <Brain className="w-4 h-4 mr-2 text-accent" />
                AI Interpretation
              </h4>
              <div className="bg-surface/50 rounded-md p-4 border border-surface">
                <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                  {dream.interpretedText}
                </p>
              </div>
            </div>
          )}

          {/* Tags and Emotions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dream.emotions.length > 0 && (
              <div>
                <h4 className="font-medium text-text-primary mb-2 flex items-center">
                  <Heart className="w-4 h-4 mr-2" />
                  Emotions
                </h4>
                <div className="flex flex-wrap gap-2">
                  {dream.emotions.map((emotion: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm"
                    >
                      {emotion}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {dream.tags.length > 0 && (
              <div>
                <h4 className="font-medium text-text-primary mb-2 flex items-center">
                  <Tag className="w-4 h-4 mr-2" />
                  Tags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {dream.tags.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {dream.linkedEvents.length > 0 && (
            <div>
              <h4 className="font-medium text-text-primary mb-2">Linked Events</h4>
              <ul className="space-y-1">
                {dream.linkedEvents.map((event: string, index: number) => (
                  <li key={index} className="text-text-secondary text-sm">
                    • {event}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}