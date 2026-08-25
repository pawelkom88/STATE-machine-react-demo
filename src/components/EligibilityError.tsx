import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const EligibilityError: React.FC = () => {
  const { enrollmentState, dispatch, performEligibilityCheck } = useEnrollment();

  return (
    <div className="enrollment-card status-view">
      <div className="error-icon" aria-hidden="true">
        ⚠️
      </div>
      <h2 className="status-title text-error">Connection Error</h2>
      <p className="status-message" role="alert">
        {enrollmentState.error || 'Something went wrong while checking your eligibility.'}
      </p>
      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={ async () => {
              dispatch({type: 'eligibilityVerificationRetried'});
              if (enrollmentState.formData) {
                  await performEligibilityCheck(enrollmentState.formData);
              }
          }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
};
