import React from 'react';

export const Success: React.FC = () => {
  const handleStartLearning = () => {
    alert('Welcome to React Fundamentals! Your lessons are ready.');
  };

  return (
    <div className="enrollment-card status-view">
      <div className="success-icon" aria-hidden="true">
        ✓
      </div>
      <h2 className="status-title">
        You're enrolled!
      </h2>
      <p className="status-message">
        Congratulations! Your spot in React Fundamentals is confirmed. Check your email for
        onboarding materials.
      </p>
      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={handleStartLearning}
        >
          Start learning
        </button>
      </div>
    </div>
  );
};
