export type ScriptSegmentType = 'phrase' | 'description';

export interface ScriptSegment {
  order: number;
  type: ScriptSegmentType;
  text: string;
}

export interface ScriptSlide {
  order: number;
  board: string;
  title: string;
  subtitle: string;
  segments: ScriptSegment[];
}

export interface CourseScript {
  version: 1;
  courseId: string;
  slides: ScriptSlide[];
}

export interface ScriptVariables {
  title: string;
  discipline: string;
  objective: string;
  durationMinutes?: number;
}
