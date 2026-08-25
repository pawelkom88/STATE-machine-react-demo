import React from 'react';

export const CheckingEligibility: React.FC = () => {
  return (
    <div className="enrollment-card status-view" data-testid="checking-eligibility-view">
      <div className="spinner" data-testid="eligibility-spinner" />
      <h2 className="status-title">Checking Eligibility</h2>
      <p className="status-message">
        We are verifying your prerequisites and experience level...
      </p>
      {/* Notice: No Back button is rendered here as per requirements */}
    </div>
  );
};
