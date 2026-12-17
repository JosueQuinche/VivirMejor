import { m, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { POSES, type Point, type Pose } from './poses'

const SEGMENTS: Array<[keyof Pose, keyof Pose]> = [
  ['neck', 'head'],
  ['neck', 'hip'],
  ['neck', 'le'],
  ['le', 'lh'],
  ['neck', 're'],
  ['re', 'rh'],
  ['hip', 'lk'],
  ['lk', 'lf'],
  ['hip', 'rk'],
  ['rk', 'rf'],
]

interface Props {
  illustration: string
  label?: string
  className?: string
  animated?: boolean
}

/** Ilustración de un ejercicio: figura animada incluida o imagen propia (URL). */
export function ExerciseIllustration({ illustration, label, className, animated = true }: Props) {
  const reduceMotion = useReducedMotion()

  if (/^(https?:)?\//.test(illustration)) {
    return (
      <img
        src={illustration}
        alt={label ?? ''}
        loading="lazy"
        className={cn('aspect-square w-full rounded-2xl object-cover', className)}
      />
    )
  }

  const pose = POSES[illustration] ?? POSES.reach_up
  const play = animated && !reduceMotion
  const transition = {
    duration: 1.6,
    repeat: Infinity,
    repeatType: 'reverse' as const,
    ease: 'easeInOut' as const,
  }
  const pick = (p: Pose, k: keyof Pose): Point => p[k]

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={label ?? pose.label}
      className={cn('bg-secondary/70 aspect-square w-full rounded-2xl', className)}
    >
      <circle cx="100" cy="104" r="84" className="fill-primary/8" />
      <line
        x1="40"
        y1="188"
        x2="160"
        y2="188"
        className="stroke-border"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {pose.seated && (
        <g className="stroke-muted-foreground/40" strokeWidth="5" strokeLinecap="round" fill="none">
          <line x1="64" y1="134" x2="136" y2="134" />
          <line x1="68" y1="134" x2="68" y2="186" />
          <line x1="132" y1="134" x2="132" y2="186" />
        </g>
      )}
      <g className="stroke-foreground" strokeWidth="7" strokeLinecap="round" fill="none">
        {SEGMENTS.map(([from, to]) => {
          const a1 = pick(pose.a, from)
          const a2 = pick(pose.a, to)
          const b1 = pick(pose.b, from)
          const b2 = pick(pose.b, to)
          return play ? (
            <m.line
              key={`${from}-${to}`}
              initial={{ x1: a1[0], y1: a1[1], x2: a2[0], y2: a2[1] }}
              animate={{ x1: b1[0], y1: b1[1], x2: b2[0], y2: b2[1] }}
              transition={transition}
            />
          ) : (
            <line key={`${from}-${to}`} x1={b1[0]} y1={b1[1]} x2={b2[0]} y2={b2[1]} />
          )
        })}
      </g>
      {play ? (
        <m.circle
          r="14"
          className="fill-primary"
          initial={{ cx: pose.a.head[0], cy: pose.a.head[1] }}
          animate={{ cx: pose.b.head[0], cy: pose.b.head[1] }}
          transition={transition}
        />
      ) : (
        <circle r="14" cx={pose.b.head[0]} cy={pose.b.head[1]} className="fill-primary" />
      )}
    </svg>
  )
}
