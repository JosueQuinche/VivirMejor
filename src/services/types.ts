import type {
  Diagnostic,
  Exercise,
  Profile,
  ReminderSettings,
  Routine,
  Session,
  SurveyAnswers,
  SurveyResponse,
  Video,
} from '@/types'

export interface CatalogApi {
  listRoutines(opts?: { includeHidden?: boolean }): Promise<Routine[]>
  listExercises(): Promise<Exercise[]>
  saveRoutine(routine: Routine): Promise<void>
  saveExercise(exercise: Exercise): Promise<void>
  setRoutineVisibility(id: string, visible: boolean): Promise<void>
  reorderRoutines(orderedIds: string[]): Promise<void>
  listVideos(opts?: { includeHidden?: boolean }): Promise<Video[]>
  saveVideo(video: Video): Promise<void>
  deleteVideo(id: string): Promise<void>
  setVideoVisibility(id: string, visible: boolean): Promise<void>
  reorderVideos(orderedIds: string[]): Promise<void>
}

export interface UserDataApi {
  getProfile(): Promise<Profile | null>
  saveProfile(profile: Omit<Profile, 'role'>): Promise<void>
  listSessions(): Promise<Session[]>
  addSession(session: Session): Promise<void>
  rateSession(id: string, rating: number): Promise<void>
  listFavorites(): Promise<string[]>
  setFavorite(routineId: string, favorite: boolean): Promise<void>
  getLatestDiagnostic(): Promise<Diagnostic | null>
  saveDiagnostic(diagnostic: Diagnostic): Promise<void>
  getReminder(): Promise<ReminderSettings | null>
  saveReminder(
    settings: ReminderSettings,
    subscription?: PushSubscriptionJSON | null,
  ): Promise<void>
}

export interface AdminSessionRow {
  routineId: string
  completedAt: string
  minutes: number
  rating: number | null
}

export interface AdminApi {
  countUsers(): Promise<number | null>
  listAllSessions(): Promise<AdminSessionRow[]>
  listSurveyResponses(): Promise<SurveyResponse[]>
}

export interface SurveyApi {
  submit(answers: SurveyAnswers): Promise<void>
}
