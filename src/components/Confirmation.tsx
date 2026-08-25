import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const Confirmation: React.FC = () => {
  const { enrollmentState, dispatch, formattedPrice, performEnrollment } = useEnrollment();

  const handleConfirm = async () => {
    dispatch({ type: 'enrollmentConfirmed' });
    if (enrollmentState.formData && enrollmentState.selectedCourseOption) {
      await performEnrollment(enrollmentState.formData, enrollmentState.selectedCourseOption);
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
            <strong>Name:</strong> {enrollmentState.formData?.fullName}
          </p>
          <p>
            <strong>Email:</strong> {enrollmentState.formData?.email}
          </p>
          <p>
            <strong>Experience:</strong>{' '}
            <span style={{ textTransform: 'capitalize' }}>
              {enrollmentState.formData?.experienceLevel}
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
            {enrollmentState.selectedCourseOption?.format === 'self-paced'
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
