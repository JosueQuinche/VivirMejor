/**
 * Ilustraciones de los ejercicios: figuras simples que se mueven entre dos posiciones (A ↔ B).
 * Cada clave puede usarse en el campo "ilustración" de un ejercicio desde el panel.
 */
export type Point = [number, number]
export interface Pose {
  head: Point
  neck: Point
  hip: Point
  le: Point
  lh: Point
  re: Point
  rh: Point
  lk: Point
  lf: Point
  rk: Point
  rf: Point
}

export interface PoseAnimation {
  label: string
  seated: boolean
  a: Pose
  b: Pose
}

const STAND: Pose = {
  head: [100, 36],
  neck: [100, 56],
  hip: [100, 114],
  le: [86, 84],
  lh: [82, 110],
  re: [114, 84],
  rh: [118, 110],
  lk: [93, 150],
  lf: [91, 186],
  rk: [107, 150],
  rf: [109, 186],
}

const SIT: Pose = {
  head: [100, 50],
  neck: [100, 70],
  hip: [100, 126],
  le: [86, 96],
  lh: [88, 120],
  re: [114, 96],
  rh: [112, 120],
  lk: [82, 130],
  lf: [80, 184],
  rk: [118, 130],
  rf: [120, 184],
}

const stand = (o: Partial<Pose> = {}): Pose => ({ ...STAND, ...o })
const sit = (o: Partial<Pose> = {}): Pose => ({ ...SIT, ...o })
const lift = (p: Pose, dy: number): Pose =>
  Object.fromEntries(Object.entries(p).map(([k, [x, y]]) => [k, [x, y - dy]])) as unknown as Pose

export const POSES: Record<string, PoseAnimation> = {
  neck_side: {
    label: 'Cuello: inclinación lateral',
    seated: true,
    a: sit({ head: [88, 53] }),
    b: sit({ head: [112, 53] }),
  },
  neck_nod: {
    label: 'Cuello: arriba y abajo',
    seated: true,
    a: sit({ head: [100, 47] }),
    b: sit({ head: [100, 60] }),
  },
  shoulder_rolls: {
    label: 'Círculos de hombros',
    seated: true,
    a: sit({ le: [80, 82], lh: [92, 72], re: [120, 82], rh: [108, 72] }),
    b: sit({ le: [82, 100], lh: [92, 74], re: [118, 100], rh: [108, 74] }),
  },
  chest_opener: {
    label: 'Apertura de pecho',
    seated: false,
    a: stand(),
    b: stand({ le: [74, 66], lh: [52, 58], re: [126, 66], rh: [148, 58] }),
  },
  seated_twist: {
    label: 'Giro de tronco sentado',
    seated: true,
    a: sit({ head: [94, 50], le: [100, 100], lh: [120, 112], re: [124, 92], rh: [130, 118] }),
    b: sit({ head: [106, 50], le: [76, 92], lh: [70, 118], re: [100, 100], rh: [80, 112] }),
  },
  standing_twist: {
    label: 'Giro de tronco de pie',
    seated: false,
    a: stand({ head: [104, 36], le: [112, 80], lh: [124, 70], re: [132, 84], rh: [140, 74] }),
    b: stand({ head: [96, 36], le: [68, 84], lh: [60, 74], re: [88, 80], rh: [76, 70] }),
  },
  side_bend: {
    label: 'Estiramiento lateral',
    seated: false,
    a: stand({
      head: [86, 40],
      neck: [93, 58],
      re: [108, 34],
      rh: [86, 16],
      le: [80, 88],
      lh: [80, 114],
    }),
    b: stand({
      head: [114, 40],
      neck: [107, 58],
      le: [92, 34],
      lh: [114, 16],
      re: [120, 88],
      rh: [120, 114],
    }),
  },
  reach_up: {
    label: 'Alcance hacia arriba',
    seated: false,
    a: stand(),
    b: stand({ head: [100, 34], le: [90, 34], lh: [98, 12], re: [110, 34], rh: [102, 12] }),
  },
  wrist_stretch: {
    label: 'Estiramiento de muñecas',
    seated: true,
    a: sit({ re: [128, 72], rh: [156, 68], le: [112, 80], lh: [150, 72] }),
    b: sit({ le: [72, 72], lh: [44, 68], re: [88, 80], rh: [50, 72] }),
  },
  arm_circles: {
    label: 'Círculos de brazos',
    seated: false,
    a: stand({ le: [74, 58], lh: [48, 62], re: [126, 58], rh: [152, 62] }),
    b: stand({ le: [74, 52], lh: [48, 44], re: [126, 52], rh: [152, 44] }),
  },
  march: {
    label: 'Marcha en el sitio',
    seated: false,
    a: stand({ lk: [86, 124], lf: [88, 158], re: [122, 74], rh: [118, 58] }),
    b: stand({ rk: [114, 124], rf: [112, 158], le: [78, 74], lh: [82, 58] }),
  },
  squat: {
    label: 'Sentadilla',
    seated: false,
    a: stand(),
    b: stand({
      head: [100, 66],
      neck: [100, 86],
      hip: [100, 136],
      le: [86, 96],
      lh: [92, 90],
      re: [114, 96],
      rh: [108, 90],
      lk: [80, 148],
      rk: [120, 148],
    }),
  },
  calf_raise: {
    label: 'Elevación de talones',
    seated: false,
    a: stand(),
    b: { ...lift(STAND, 8), lf: [91, 182], rf: [109, 182] },
  },
  breathing: {
    label: 'Respiración',
    seated: true,
    a: sit(),
    b: sit({ head: [100, 48], le: [76, 82], lh: [58, 70], re: [124, 82], rh: [142, 70] }),
  },
  hip_circles: {
    label: 'Círculos de cadera',
    seated: false,
    a: stand({
      hip: [94, 114],
      le: [78, 90],
      lh: [86, 112],
      re: [118, 90],
      rh: [104, 112],
      lk: [89, 150],
      rk: [103, 150],
    }),
    b: stand({
      hip: [106, 114],
      le: [82, 90],
      lh: [96, 112],
      re: [122, 90],
      rh: [114, 112],
      lk: [97, 150],
      rk: [111, 150],
    }),
  },
  leg_extension: {
    label: 'Extensión de rodilla',
    seated: true,
    a: sit(),
    b: sit({ rk: [124, 128], rf: [150, 138] }),
  },
  eye_palming: {
    label: 'Descanso visual',
    seated: true,
    a: sit({ le: [82, 84], lh: [94, 52], re: [118, 84], rh: [106, 52] }),
    b: sit(),
  },
  step_jacks: {
    label: 'Pasos laterales con brazos',
    seated: false,
    a: stand(),
    b: stand({
      le: [78, 60],
      lh: [66, 36],
      re: [122, 60],
      rh: [134, 36],
      lk: [84, 150],
      lf: [74, 186],
    }),
  },
  spine_roll: {
    label: 'Rodar la columna',
    seated: true,
    a: sit(),
    b: sit({
      head: [100, 92],
      neck: [100, 104],
      le: [88, 124],
      lh: [88, 150],
      re: [112, 124],
      rh: [112, 150],
    }),
  },
}

export const POSE_KEYS = Object.keys(POSES)
