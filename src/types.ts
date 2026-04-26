export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  rest: number;
  weight: number;
  order: number;
  proTip?: string;
}

export interface Routine {
  id: string;
  name: string;
  createdAt: string;
  isDefault?: boolean;
}

export interface WorkoutLog {
  id: string;
  date: string;
  routineName: string;
  duration: number; // in minutes
  volume: number; // weight lifted in kg/tons
}

export interface UserProfile {
  uid: string;
  displayName: string;
  totalWorkouts: number;
  longestStreak: number;
  currentStreak: number;
  lastWorkoutDate: string | null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}
