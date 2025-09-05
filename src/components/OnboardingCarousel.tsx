import { useState } from 'react';
import { Brain, Shield, Sparkles, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface OnboardingCarouselProps {
  onComplete: () => void;
}

const onboardingSteps = [
  {
    icon: <Brain className="w-16 h-16 text-accent" />,
    title: "Welcome to Dream Weaver",
    description: "Your personal AI-powered dream journal that helps you understand the hidden meanings in your dreams.",
  },
  {
    icon: <Shield className="w-16 h-16 text-primary" />,
    title: "Privacy First",
    description: "Your dreams are encrypted before storage. Only you have access to your personal dream data.",
  },
  {
    icon: <Sparkles className="w-16 h-16 text-accent" />,
    title: "AI Insights",
    description: "Our advanced AI analyzes your dreams to find patterns, symbols, and connections to your waking life.",
  },
];

export function OnboardingCarousel({ onComplete }: OnboardingCarouselProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const { updateUser } = useAuth();

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    await updateUser({ onboarded: true });
    onComplete();
  };

  const currentStepData = onboardingSteps[currentStep];

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="max-w-md mx-auto text-center space-y-8 animate-fade-in">
        {/* Progress Indicators */}
        <div className="flex justify-center space-x-2">
          {onboardingSteps.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                index <= currentStep ? 'bg-accent' : 'bg-surface'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6 animate-slide-up">
          <div className="flex justify-center">
            {currentStepData.icon}
          </div>
          
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-text-primary">
              {currentStepData.title}
            </h2>
            <p className="text-text-secondary leading-relaxed">
              {currentStepData.description}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-4">
          <button
            onClick={handleNext}
            className="w-full btn-accent font-medium"
          >
            {currentStep === onboardingSteps.length - 1 ? (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Get Started
              </>
            ) : (
              'Continue'
            )}
          </button>

          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="text-text-secondary hover:text-text-primary transition-colors duration-200"
            >
              Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
