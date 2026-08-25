import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const Confirmation: React.FC = () => {
  const { state, dispatch, formattedPrice, performEnrollment } = useEnrollment();

  const handleConfirm = async () => {
    dispatch({ type: 'enrollmentConfirmed' });
    if (state.formData && state.selectedCourseOption) {
      await performEnrollment(state.formData, state.selectedCourseOption);
    }
  };

  return (
    <div className="enrollment-card">
      <div className="course-header">
        <h2 className="course-title">Review & Confirm</h2>
        <p className="course-description">
          Please review your details and selected course options.
        </p>
      </div>

      <div className="confirmation-summary">
        <div className="summary-section">
          <h3>Your Details</h3>
          <p>
            <strong>Name:</strong> {state.formData?.fullName}
          </p>
          <p>
            <strong>Email:</strong> {state.formData?.email}
          </p>
          <p>
            <strong>Experience:</strong>{' '}
            <span style={{ textTransform: 'capitalize' }}>
              {state.formData?.experienceLevel}
            </span>
          </p>
        </div>

        <div className="summary-section">
          <h3>Course Details</h3>
          <p>
            <strong>Course:</strong> React Fundamentals
          </p>
          <p>
            <strong>Format:</strong>{' '}
            {state.selectedCourseOption?.format === 'self-paced'
              ? 'Self-paced'
              : 'Instructor-led'}
          </p>
          <p className="total-price">
            <strong>Total Price:</strong> {formattedPrice}
          </p>
        </div>
      </div>

      <div className="btn-group">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'previousStepRequested' })}
        >
          ← Back to Options
        </button>
        <button
          className="btn btn-primary"
          onClick={handleConfirm}
        >
          Confirm & Enroll
        </button>
      </div>
    </div>
  );
};
