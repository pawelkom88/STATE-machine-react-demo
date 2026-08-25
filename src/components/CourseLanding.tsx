import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

export const CourseLanding: React.FC = () => {
  const { dispatch } = useEnrollment();

  return (
    <div className="enrollment-card">
      <div className="course-header">
        <h1 className="course-title">React Fundamentals</h1>
        <p className="course-description">
          Master the fundamentals of React with TypeScript, hooks, and clean architecture.
          Build robust modern applications from scratch.
        </p>
      </div>

      <div className="course-meta">
        <div className="meta-item">
          <span className="meta-label">Course Price</span>
          <span className="meta-value">From £49</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Curriculum</span>
          <span className="meta-value">24 lessons</span>
        </div>
      </div>

      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'enrollmentInitiated' })}
        >
          Start Enrollment
        </button>
      </div>
    </div>
  );
};
