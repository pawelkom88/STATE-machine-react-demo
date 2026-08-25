import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const EligibilityError: React.FC = () => {
  const { state, dispatch, performEligibilityCheck } = useEnrollment();

  return (
    <div className="enrollment-card status-view">
      <div className="error-icon" aria-hidden="true">
        ⚠️
      </div>
      <h2 className="status-title text-error">Connection Error</h2>
      <p className="status-message" role="alert">
        {state.error || 'Something went wrong while checking your eligibility.'}
      </p>
      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={ async () => {
              dispatch({type: 'eligibilityVerificationRetried'});
              if (state.formData) {
                  await performEligibilityCheck(state.formData);
              }
          }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
};
