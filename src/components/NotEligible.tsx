import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const NotEligible: React.FC = () => {
  const { enrollmentState, dispatch } = useEnrollment();

  return (
    <div className="enrollment-card status-view">
      <h2 className="status-title" style={{ color: '#c53030' }}>
        Prerequisites Not Met
      </h2>
      <div className="error-banner" role="alert">
        {enrollmentState.notEligibleReason ||
          "You do not currently meet the requirements for this course."}
      </div>
      <p className="status-message">
        You can return to the form and change your experience level if you have prior programming knowledge.
      </p>
      <div className="btn-group">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'previousStepRequested' })}
        >
          ← Change Experience Level
        </button>
      </div>
    </div>
  );
};
