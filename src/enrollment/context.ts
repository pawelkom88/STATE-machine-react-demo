import { createContext } from 'react';
import type { Dispatch } from 'react';
import type { EnrollmentEvent, EnrollmentState } from './types';

export interface EnrollmentContextValue {
  state: EnrollmentState;
  dispatch: Dispatch<EnrollmentEvent>;
}

export const EnrollmentContext = createContext<EnrollmentContextValue | undefined>(
  undefined
);
