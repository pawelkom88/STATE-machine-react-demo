import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const CourseOptions: React.FC = () => {
  const { state, dispatch } = useEnrollment();
  const selectedFormat = state.selectedCourseOption?.format;

  return (
    <div className="enrollment-card">
      <div className="course-header">
        <h2 className="course-title">Select Learning Format</h2>
        <p className="course-description">
          You are eligible! Choose the format that best fits your schedule and goals.
        </p>
      </div>

      <div className="options-container">
        <button
          type="button"
          className={`option-card ${selectedFormat === 'self-paced' ? 'selected' : ''}`}
          onClick={() => {
            dispatch({
              type: 'learningFormatSelected',
              payload: { format: 'self-paced' },
            });
          }}
          aria-pressed={selectedFormat === 'self-paced'}
        >
          <div>
            <div className="option-title">Self-paced</div>
            <p style={{ fontSize: '13px', color: '#718096', marginTop: '4px' }}>
              Learn at your own pace with lifetime access to all exercises.
            </p>
          </div>
          <div className="option-price">£49</div>
        </button>

        <button
          type="button"
          className={`option-card ${selectedFormat === 'instructor-led' ? 'selected' : ''}`}
          onClick={() => {
            dispatch({
              type: 'learningFormatSelected',
              payload: { format: 'instructor-led' },
            });
          }}
          aria-pressed={selectedFormat === 'instructor-led'}
        >
          <div>
            <div className="option-title">Instructor-led</div>
            <p style={{ fontSize: '13px', color: '#718096', marginTop: '4px' }}>
              Weekly live sessions, dedicated 1-on-1 code reviews and direct Q&A.
            </p>
          </div>
          <div className="option-price">£99</div>
        </button>
      </div>

      <div className="btn-group">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'previousStepRequested' })}
        >
          ← Back to Form
        </button>
        <button
          className="btn btn-primary"
          disabled={!selectedFormat}
          onClick={() => dispatch({ type: 'learningFormatConfirmed' })}
        >
          Continue to Summary →
        </button>
      </div>
    </div>
  );
};
