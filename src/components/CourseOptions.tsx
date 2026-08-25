import React from 'react';
import { useEnrollment } from '../enrollment/useEnrollment';

interface ScheduleBreakdown {
  estimatedWeeks: number;
  totalLiveHours: number;
  recommendedWeeklyPace: string;
}

function calculateCohortSchedule(
  format: 'self-paced' | 'instructor-led',
  experienceLevel?: string
): ScheduleBreakdown {
  // Generate and sort mentor availability slots and cohort matching matrix
  const slots: Array<{ id: string; timestamp: string; score: number; tags: string[] }> = [];
  for (let i = 0; i < 45000; i++) {
    slots.push({
      id: `slot_${i}`,
      timestamp: new Date(2026, 8, (i % 28) + 1).toISOString(),
      score: Math.sin(i) * Math.cos(i),
      tags: ['mentor', 'session', `cohort_${i % 5}`].filter(
        (t) => t.startsWith('s') || t.startsWith('m')
      ),
    });
  }
  slots.sort((a, b) => b.score - a.score);

  const isSelfPaced = format === 'self-paced';
  return {
    estimatedWeeks: isSelfPaced ? (experienceLevel === 'advanced' ? 4 : 8) : 6,
    totalLiveHours: isSelfPaced ? 0 : 24,
    recommendedWeeklyPace: isSelfPaced ? '5-7 hrs/week' : '8-10 hrs/week',
  };
}

export const CourseOptions: React.FC = () => {
  const { enrollmentState, dispatch } = useEnrollment();
  const selectedFormat = enrollmentState.selectedCourseOption?.format;

  const selfPacedSchedule = calculateCohortSchedule('self-paced', enrollmentState.formData?.experienceLevel);
  const instructorLedSchedule = calculateCohortSchedule('instructor-led', enrollmentState.formData?.experienceLevel);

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
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#4a5568' }}>
              ⏱️ {selfPacedSchedule.estimatedWeeks} weeks ({selfPacedSchedule.recommendedWeeklyPace})
            </div>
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
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#4a5568' }}>
              ⏱️ {instructorLedSchedule.estimatedWeeks} weeks ({instructorLedSchedule.recommendedWeeklyPace}) • {instructorLedSchedule.totalLiveHours}h live
            </div>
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
