-- Generado por scripts/generate-seed.ts a partir de src/data/seed.ts. No editar a mano.
-- Rutinas, ejercicios y videos iniciales de Vivir Mejor. Se puede ejecutar varias veces.
begin;

insert into public.exercises (id, name, illustration, steps, reps, seconds, caution) values
  ('e0000000-0000-4000-8000-000000000001', 'Inclinación lateral de cuello', 'neck_side', array['Siéntate derecho con los hombros relajados.', 'Lleva la oreja derecha hacia el hombro derecho sin subir el hombro.', 'Mantén 15 segundos respirando lento y cambia de lado.']::text[], null, 15, 'Muévete despacio; si sientes mareo u hormigueo, detente.'),
  ('e0000000-0000-4000-8000-000000000002', 'Sí con la cabeza', 'neck_nod', array['Mira al frente con la espalda apoyada.', 'Baja la barbilla hacia el pecho lentamente.', 'Vuelve al centro y mira un poco hacia arriba, sin forzar.']::text[], 10, null, 'No eches la cabeza muy atrás si tienes molestias cervicales.'),
  ('e0000000-0000-4000-8000-000000000003', 'Círculos de hombros', 'shoulder_rolls', array['Coloca las puntas de los dedos sobre los hombros.', 'Dibuja círculos grandes con los codos hacia atrás.', 'Haz la mitad de repeticiones hacia adelante.']::text[], 12, null, 'Mantén el cuello relajado durante todo el movimiento.'),
  ('e0000000-0000-4000-8000-000000000004', 'Apertura de pecho', 'chest_opener', array['Ponte de pie con los pies a la altura de la cadera.', 'Abre los brazos a los lados y llévalos un poco hacia atrás.', 'Junta las escápulas, mantén 3 segundos y relaja.']::text[], 10, null, 'No arquees la zona lumbar; aprieta suavemente el abdomen.'),
  ('e0000000-0000-4000-8000-000000000005', 'Giro de tronco sentado', 'seated_twist', array['Siéntate en el borde de la silla con los pies apoyados.', 'Gira el tronco hacia la derecha y apoya la mano en el respaldo.', 'Mantén 15 segundos y cambia de lado.']::text[], null, 15, 'Gira desde la cintura, sin forzar el cuello.'),
  ('e0000000-0000-4000-8000-000000000006', 'Estiramiento lateral', 'side_bend', array['De pie, sube el brazo derecho por encima de la cabeza.', 'Inclina el tronco hacia la izquierda sin girar la cadera.', 'Mantén 15 segundos y cambia de lado.']::text[], null, 15, 'Mantén las rodillas ligeramente flexionadas.'),
  ('e0000000-0000-4000-8000-000000000007', 'Alcance hacia el techo', 'reach_up', array['Entrelaza los dedos y sube los brazos por encima de la cabeza.', 'Estírate como si quisieras tocar el techo.', 'Respira profundo 3 veces y baja despacio.']::text[], 8, null, 'Si tienes molestias en el hombro, sube solo hasta donde no duela.'),
  ('e0000000-0000-4000-8000-000000000008', 'Estiramiento de muñecas', 'wrist_stretch', array['Extiende el brazo derecho con la palma hacia afuera.', 'Con la otra mano, lleva suavemente los dedos hacia ti.', 'Mantén 15 segundos, cambia la palma hacia abajo y luego de brazo.']::text[], null, 15, 'Debe sentirse un estiramiento suave, nunca dolor.'),
  ('e0000000-0000-4000-8000-000000000009', 'Círculos de brazos', 'arm_circles', array['Abre los brazos a la altura de los hombros.', 'Haz círculos pequeños hacia adelante y luego hacia atrás.', 'Aumenta poco a poco el tamaño de los círculos.']::text[], 20, null, 'Baja los brazos si sientes cansancio intenso en los hombros.'),
  ('e0000000-0000-4000-8000-000000000010', 'Marcha en el sitio', 'march', array['Ponte de pie junto a tu silla o escritorio.', 'Sube una rodilla y luego la otra a un ritmo cómodo.', 'Acompaña con los brazos y respira de forma constante.']::text[], null, 45, 'Apóyate en el escritorio si pierdes el equilibrio.'),
  ('e0000000-0000-4000-8000-000000000011', 'Sentadilla a la silla', 'squat', array['Párate frente a la silla con los pies a la altura de los hombros.', 'Baja la cadera hasta rozar el asiento, con el pecho erguido.', 'Empuja con los talones para subir.']::text[], 10, null, 'Las rodillas no deben ir hacia adentro; usa una silla firme.'),
  ('e0000000-0000-4000-8000-000000000012', 'Elevación de talones', 'calf_raise', array['De pie, apoya las manos en el escritorio o la pared.', 'Sube en puntas de pie y mantén 2 segundos.', 'Baja despacio y repite.']::text[], 15, null, 'Haz el movimiento lento para activar la circulación sin rebotes.'),
  ('e0000000-0000-4000-8000-000000000013', 'Respiración 4-4-6', 'breathing', array['Siéntate cómodo y cierra los ojos si te sientes bien.', 'Inhala por la nariz en 4 tiempos y retén 4 tiempos.', 'Exhala por la boca en 6 tiempos, sintiendo que sueltas la tensión.']::text[], 6, null, 'Si te mareas, vuelve a tu respiración normal.'),
  ('e0000000-0000-4000-8000-000000000014', 'Círculos de cadera', 'hip_circles', array['De pie, coloca las manos en la cintura.', 'Dibuja círculos amplios con la cadera hacia un lado.', 'Cambia de dirección a la mitad.']::text[], 10, null, 'Mantén las rodillas suaves y el tronco estable.'),
  ('e0000000-0000-4000-8000-000000000015', 'Extensión de rodilla sentado', 'leg_extension', array['Siéntate derecho sin apoyar la espalda.', 'Estira una pierna hasta dejarla recta y mantén 3 segundos.', 'Bájala despacio y alterna.']::text[], 10, null, 'No bloquees la rodilla de golpe.'),
  ('e0000000-0000-4000-8000-000000000016', 'Descanso visual con palmas', 'eye_palming', array['Frota las palmas hasta que estén tibias.', 'Cúbrete los ojos sin presionar y respira lento.', 'Al retirar las manos, mira un punto lejano por 20 segundos.']::text[], null, 40, 'No presiones los ojos; solo cúbrelos.'),
  ('e0000000-0000-4000-8000-000000000017', 'Saltos sin impacto', 'step_jacks', array['Da un paso al lado mientras subes los brazos.', 'Vuelve al centro bajando los brazos.', 'Alterna lados a un ritmo que te active.']::text[], null, 40, 'Sin saltar: así cuidas rodillas y vecinos. Bebe agua al terminar.'),
  ('e0000000-0000-4000-8000-000000000018', 'Rodar la columna', 'spine_roll', array['Sentado, deja caer la barbilla hacia el pecho.', 'Baja vértebra por vértebra hacia las rodillas.', 'Sube despacio, dejando la cabeza para el final.']::text[], 5, null, 'Evítalo si tienes hernia lumbar diagnosticada; sube muy lento.'),
  ('e0000000-0000-4000-8000-000000000019', 'Giro de tronco de pie', 'standing_twist', array['De pie, con los pies firmes, cruza los brazos sobre el pecho.', 'Gira el tronco a un lado y al otro de forma controlada.', 'Deja que la mirada acompañe el giro.']::text[], 12, null, 'La cadera mira al frente; gira solo el tronco.')
on conflict (id) do update set name = excluded.name, illustration = excluded.illustration, steps = excluded.steps,
  reps = excluded.reps, seconds = excluded.seconds, caution = excluded.caution;

insert into public.routines (id, name, description, duration_minutes, places, discomfort, body_zone, level, is_visible, position) values
  ('a0000000-0000-4000-8000-000000000001', 'Cuello y espalda en el escritorio', 'Libera la tensión del cuello y la espalda alta que se acumula frente a la pantalla, sin levantarte de la silla.', 10, array['oficina', 'estudio', 'casa']::text[], 'espalda_cuello', 'Cuello, hombros y espalda alta', 'basico', true, 1),
  ('a0000000-0000-4000-8000-000000000002', 'Espalda sana en la oficina', 'Una pausa completa para estirar y fortalecer la espalda cuando pasas muchas horas sentado.', 15, array['oficina', 'estudio']::text[], 'espalda_cuello', 'Espalda completa', 'basico', true, 2),
  ('a0000000-0000-4000-8000-000000000003', 'Espalda libre en casa', 'Estiramientos amplios de pie para soltar cuello, hombros y zona lumbar en casa.', 15, array['casa']::text[], 'espalda_cuello', 'Cuello, espalda y cadera', 'basico', true, 3),
  ('a0000000-0000-4000-8000-000000000004', 'Recarga express', 'Activa la circulación y vuelve a concentrarte en solo 10 minutos. Ideal a media mañana o después de almorzar.', 10, array['oficina', 'estudio', 'casa']::text[], 'cansancio', 'Cuerpo completo', 'basico', true, 4),
  ('a0000000-0000-4000-8000-000000000005', 'Energía total', 'Más movimiento para despertar el cuerpo cuando la fatiga no te deja avanzar.', 15, array['casa', 'oficina', 'estudio']::text[], 'cansancio', 'Piernas, brazos y corazón', 'intermedio', true, 5),
  ('a0000000-0000-4000-8000-000000000006', 'Respira y suelta', 'Respiración guiada y estiramientos suaves para bajar el estrés antes de seguir con tu día.', 10, array['oficina', 'estudio', 'casa']::text[], 'estres', 'Respiración, cuello y ojos', 'basico', true, 6),
  ('a0000000-0000-4000-8000-000000000007', 'Calma profunda', 'Una pausa más larga para desconectarte: respiración, estiramientos lentos y descanso visual.', 15, array['casa', 'estudio', 'oficina']::text[], 'estres', 'Mente, espalda y respiración', 'basico', true, 7),
  ('a0000000-0000-4000-8000-000000000008', 'Movilidad de escritorio', 'Mueve todas las articulaciones que se quedan quietas al estar sentado.', 10, array['oficina', 'estudio', 'casa']::text[], 'movilidad', 'Muñecas, hombros y rodillas', 'basico', true, 8),
  ('a0000000-0000-4000-8000-000000000009', 'Cuerpo en movimiento', 'Movilidad completa de pie, de la cabeza a los tobillos, para recuperar soltura.', 15, array['casa']::text[], 'movilidad', 'Cadera, columna y piernas', 'intermedio', true, 9),
  ('a0000000-0000-4000-8000-000000000010', 'Movilidad completa de pie', 'Una pausa de pie junto al escritorio para mover cadera, columna y hombros cuando tienes más tiempo.', 15, array['oficina', 'estudio']::text[], 'movilidad', 'Cadera, columna y hombros', 'basico', true, 10),
  ('a0000000-0000-4000-8000-000000000011', 'Despierta sin moverte del cuarto', 'Activación corta para cuando estudias en casa y empiezas a sentir sueño.', 10, array['casa', 'estudio']::text[], 'cansancio', 'Piernas y brazos', 'basico', true, 11),
  ('a0000000-0000-4000-8000-000000000012', 'Pausa antiestrés en casa', 'Movimientos suaves y respiración para soltar la ansiedad del día.', 10, array['casa']::text[], 'estres', 'Respiración y espalda', 'basico', true, 12)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  duration_minutes = excluded.duration_minutes, places = excluded.places, discomfort = excluded.discomfort,
  body_zone = excluded.body_zone, level = excluded.level, is_visible = excluded.is_visible, position = excluded.position;

delete from public.routine_exercises where routine_id in ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000007', 'a0000000-0000-4000-8000-000000000008', 'a0000000-0000-4000-8000-000000000009', 'a0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000000012');
insert into public.routine_exercises (routine_id, exercise_id, position, duration_seconds) values
  ('a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 1, 150),
  ('a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000002', 2, 150),
  ('a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000003', 3, 150),
  ('a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000005', 4, 150),
  ('a0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000003', 1, 180),
  ('a0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000004', 2, 180),
  ('a0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000005', 3, 180),
  ('a0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000006', 4, 180),
  ('a0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000018', 5, 180),
  ('a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000001', 1, 180),
  ('a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000004', 2, 180),
  ('a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000006', 3, 180),
  ('a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000019', 4, 180),
  ('a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000018', 5, 180),
  ('a0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000010', 1, 150),
  ('a0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000009', 2, 150),
  ('a0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000012', 3, 150),
  ('a0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000007', 4, 150),
  ('a0000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000010', 1, 180),
  ('a0000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000017', 2, 180),
  ('a0000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000011', 3, 180),
  ('a0000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000009', 4, 180),
  ('a0000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000012', 5, 180),
  ('a0000000-0000-4000-8000-000000000006', 'e0000000-0000-4000-8000-000000000013', 1, 150),
  ('a0000000-0000-4000-8000-000000000006', 'e0000000-0000-4000-8000-000000000001', 2, 150),
  ('a0000000-0000-4000-8000-000000000006', 'e0000000-0000-4000-8000-000000000016', 3, 150),
  ('a0000000-0000-4000-8000-000000000006', 'e0000000-0000-4000-8000-000000000007', 4, 150),
  ('a0000000-0000-4000-8000-000000000007', 'e0000000-0000-4000-8000-000000000013', 1, 180),
  ('a0000000-0000-4000-8000-000000000007', 'e0000000-0000-4000-8000-000000000018', 2, 180),
  ('a0000000-0000-4000-8000-000000000007', 'e0000000-0000-4000-8000-000000000006', 3, 180),
  ('a0000000-0000-4000-8000-000000000007', 'e0000000-0000-4000-8000-000000000016', 4, 180),
  ('a0000000-0000-4000-8000-000000000007', 'e0000000-0000-4000-8000-000000000013', 5, 180),
  ('a0000000-0000-4000-8000-000000000008', 'e0000000-0000-4000-8000-000000000008', 1, 150),
  ('a0000000-0000-4000-8000-000000000008', 'e0000000-0000-4000-8000-000000000003', 2, 150),
  ('a0000000-0000-4000-8000-000000000008', 'e0000000-0000-4000-8000-000000000015', 3, 150),
  ('a0000000-0000-4000-8000-000000000008', 'e0000000-0000-4000-8000-000000000005', 4, 150),
  ('a0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000014', 1, 180),
  ('a0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000019', 2, 180),
  ('a0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000009', 3, 180),
  ('a0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000011', 4, 180),
  ('a0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000012', 5, 180),
  ('a0000000-0000-4000-8000-000000000010', 'e0000000-0000-4000-8000-000000000014', 1, 180),
  ('a0000000-0000-4000-8000-000000000010', 'e0000000-0000-4000-8000-000000000019', 2, 180),
  ('a0000000-0000-4000-8000-000000000010', 'e0000000-0000-4000-8000-000000000004', 3, 180),
  ('a0000000-0000-4000-8000-000000000010', 'e0000000-0000-4000-8000-000000000008', 4, 180),
  ('a0000000-0000-4000-8000-000000000010', 'e0000000-0000-4000-8000-000000000012', 5, 180),
  ('a0000000-0000-4000-8000-000000000011', 'e0000000-0000-4000-8000-000000000017', 1, 200),
  ('a0000000-0000-4000-8000-000000000011', 'e0000000-0000-4000-8000-000000000011', 2, 200),
  ('a0000000-0000-4000-8000-000000000011', 'e0000000-0000-4000-8000-000000000009', 3, 200),
  ('a0000000-0000-4000-8000-000000000012', 'e0000000-0000-4000-8000-000000000013', 1, 200),
  ('a0000000-0000-4000-8000-000000000012', 'e0000000-0000-4000-8000-000000000014', 2, 200),
  ('a0000000-0000-4000-8000-000000000012', 'e0000000-0000-4000-8000-000000000018', 3, 200);

insert into public.videos (id, youtube_id, title, channel, language, is_short, is_visible, position) values
  ('e7a4f1c0-ccb4-47c3-a7f9-d68bc6fe0f4c', 'qi6KHvttttY', 'Descubre 5 ejercicios revitalizantes para el trabajo', 'Tecu', 'es', true, true, 1),
  ('8e1f8166-8dd1-4a92-b96b-d19062864aee', 'fOa5Y_p8QcU', '¡Actívate en el trabajo! 7 ejercicios para hacer en la oficina', 'Sientete Joven', 'es', true, true, 2),
  ('57bf1da7-c25c-46da-a415-e97417e1e085', 'Lg-fpy1vDP4', 'Pausa activa lúdica de 3 minutos para la oficina o el teletrabajo', 'Oficina Activa', 'es', false, true, 3),
  ('8082ede2-a655-4354-a0e4-43d376b6ab56', 'fsVs5DfdpaQ', 'Estiramientos energizantes en la silla, en 2 minutos', 'Lizzie Williamson', 'en', false, true, 4),
  ('facb5d59-2e04-4a27-8f65-cf11e9f64c5a', 'CLsS4T4R7cQ', 'Rutina de 1 minuto para hacer en el escritorio', 'Wakeout', 'en', false, true, 5)
on conflict (youtube_id) do update set title = excluded.title, channel = excluded.channel,
  language = excluded.language, is_short = excluded.is_short;

commit;
