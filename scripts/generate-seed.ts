/**
 * Genera supabase/seed.sql con las rutinas, ejercicios y videos iniciales (src/data/seed.ts y videos.ts).
 * Uso: npm run seed:sql
 */
import { SEED_EXERCISES, SEED_ROUTINES } from '../src/data/seed.ts'
import { SEED_VIDEOS } from '../src/data/videos.ts'

const q = (v: string) => `'${v.replace(/'/g, "''")}'`
const arr = (xs: string[]) => `array[${xs.map(q).join(', ')}]::text[]`
const num = (n: number | null) => (n === null ? 'null' : String(n))

const out: string[] = [
  '-- Generado por scripts/generate-seed.ts a partir de src/data/seed.ts. No editar a mano.',
  '-- Rutinas, ejercicios y videos iniciales de Vivir Mejor. Se puede ejecutar varias veces.',
  'begin;',
  '',
  'insert into public.exercises (id, name, illustration, steps, reps, seconds, caution) values',
  SEED_EXERCISES.map(
    (e) =>
      `  (${q(e.id)}, ${q(e.name)}, ${q(e.illustration)}, ${arr(e.steps)}, ${num(e.reps)}, ${num(e.seconds)}, ${q(e.caution)})`,
  ).join(',\n'),
  'on conflict (id) do update set name = excluded.name, illustration = excluded.illustration, steps = excluded.steps,',
  '  reps = excluded.reps, seconds = excluded.seconds, caution = excluded.caution;',
  '',
  'insert into public.routines (id, name, description, duration_minutes, places, discomfort, body_zone, level, is_visible, position) values',
  SEED_ROUTINES.map(
    (r) =>
      `  (${q(r.id)}, ${q(r.name)}, ${q(r.description)}, ${r.durationMinutes}, ${arr(r.places)}, ${q(r.discomfort)}, ${q(r.bodyZone)}, ${q(r.level)}, ${r.isVisible}, ${r.position})`,
  ).join(',\n'),
  'on conflict (id) do update set name = excluded.name, description = excluded.description,',
  '  duration_minutes = excluded.duration_minutes, places = excluded.places, discomfort = excluded.discomfort,',
  '  body_zone = excluded.body_zone, level = excluded.level, is_visible = excluded.is_visible, position = excluded.position;',
  '',
  `delete from public.routine_exercises where routine_id in (${SEED_ROUTINES.map((r) => q(r.id)).join(', ')});`,
  'insert into public.routine_exercises (routine_id, exercise_id, position, duration_seconds) values',
  SEED_ROUTINES.flatMap((r) =>
    r.exercises.map(
      (x) => `  (${q(r.id)}, ${q(x.exerciseId)}, ${x.position}, ${x.durationSeconds})`,
    ),
  ).join(',\n') + ';',
  '',
  'insert into public.videos (id, youtube_id, title, channel, language, is_short, is_visible, position) values',
  SEED_VIDEOS.map(
    (v) =>
      `  (${q(v.id)}, ${q(v.youtubeId)}, ${q(v.title)}, ${q(v.channel)}, ${q(v.language)}, ${v.isShort}, ${v.isVisible}, ${v.position})`,
  ).join(',\n'),
  'on conflict (youtube_id) do update set title = excluded.title, channel = excluded.channel,',
  '  language = excluded.language, is_short = excluded.is_short;',
  '',
  'commit;',
  '',
]

process.stdout.write(out.join('\n'))
