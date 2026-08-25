import React from 'react';

export const Enrolling: React.FC = () => {
  return (
    <div className="enrollment-card status-view" data-testid="enrolling-view">
      <div className="spinner" data-testid="enrolling-spinner" />
      <h2 className="status-title">Enrolling you...</h2>
      <p className="status-message">
        Processing your enrollment and setting up your course dashboard...
      </p>
    </div>
  );
};
