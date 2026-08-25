import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const EnrollmentError: React.FC = () => {
  const { state, dispatch, performEnrollment } = useEnrollment();

  return (
    <div className="enrollment-card status-view">
      <div className="error-icon" aria-hidden="true">
        ⚠️
      </div>
      <h2 className="status-title text-error">Enrollment Failed</h2>
      <p className="status-message" role="alert">
        {state.error || 'Something went wrong while processing your enrollment.'}
      </p>
      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={async () => {
            dispatch({ type: 'enrollmentRetried' });
            if (state.formData && state.selectedCourseOption) {
              await performEnrollment(state.formData, state.selectedCourseOption);
            }
          }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
};
