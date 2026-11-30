import type { Role } from '@/lib/permissions/roles';

export type ProductTourId =
  | 'patient-dashboard'
  | 'patient-medical-record'
  | 'patient-appointments'
  | 'patient-exercises'
  | 'patient-documents'
  | 'patient-history'
  | 'patient-profile'
  | 'patient-sessions'
  | 'patient-notifications'
  | 'patient-consent'
  | 'patient-intake';

export type TourStatus = 'not-started' | 'completed' | 'skipped';

export type TourStepDefinition = {
  id: string;
  title: string;
  description: string;
  /** Stable semantic selector(s). The first visible match is used. */
  target: string | string[];
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
};

export type ProductTourDefinition = {
  id: ProductTourId;
  title: string;
  roles: Role[];
  /** Pathname matcher, e.g. dashboard or medical record Ringkasan. */
  match: (pathname: string) => boolean;
  /** Target yang harus siap sebelum auto-start (mencegah tour mulai terlalu dini). */
  readyTargets?: string[];
  steps: TourStepDefinition[];
};

export type ProductTourState = {
  isTourActive: boolean;
  activeTour: ProductTourId | null;
  currentStep: number;
  totalSteps: number;
};

export type ProductTourActions = {
  startTour: (tourId: ProductTourId) => void;
  stopTour: () => void;
  nextStep: () => void;
  previousStep: () => void;
  skipTour: () => void;
  completeTour: () => void;
  restartTour: (tourId: ProductTourId) => void;
};

export type ProductTourApi = ProductTourState & ProductTourActions;
