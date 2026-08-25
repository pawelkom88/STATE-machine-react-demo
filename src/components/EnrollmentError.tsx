import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const EnrollmentError: React.FC = () => {
  const { enrollmentState, dispatch, performEnrollment } = useEnrollment();

  return (
    <div className="enrollment-card status-view">
      <div className="error-icon" aria-hidden="true">
        ⚠️
      </div>
      <h2 className="status-title text-error">Enrollment Failed</h2>
      <p className="status-message" role="alert">
        {enrollmentState.error || 'Something went wrong while processing your enrollment.'}
      </p>
      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={async () => {
            dispatch({ type: 'enrollmentRetried' });
            if (enrollmentState.formData && enrollmentState.selectedCourseOption) {
              await performEnrollment(enrollmentState.formData, enrollmentState.selectedCourseOption);
            }
          }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
};
