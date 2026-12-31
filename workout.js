import { all, put, get } from './database.js';
import { $, toast, modal, closeModal, esc } from './ui.js';

let activeId = null;
let timer = null;
let seconds = 60;
let saveQueue = Promise.resolve();

function queueSave(task) {
  saveQueue = saveQueue.then(task).catch(error => {
    console.error('Workout save failed:', error);
    toast('Не удалось сохранить изменение');
  });
  return saveQueue;
}

async function refreshWorkout() {
  if (!activeId) return;
  const app = $('#app');
  if (!app) return;
  app.innerHTML = await renderWorkout(activeId);
  await bindWorkout();
}

export async function startWorkout(programWorkout = null) {
  const existing = (await all('workouts')).find(w => w.status === 'active');
  if (existing) {
    activeId = existing.id;
    location.hash = `workout/${existing.id}`;
    return;
  }

  const id = `workout_${Date.now()}`;
  const workout = {
    id,
    date: new Date().toISOString(),
    status: 'active',
    name: programWorkout?.name || 'Своя тренировка',
    exerciseIds: [...(programWorkout?.exerciseIds || [])],
    startedAt: Date.now(),
    notes: ''
  };

  await put('workouts', workout);
  activeId = id;
  for (const exerciseId of workout.exerciseIds) {
    await addSet(id, exerciseId);
  }
  location.hash = `workout/${id}`;
}

export async function renderWorkout(id) {
  const workout = await get('workouts', id);
  if (!workout) return '<div class="empty">Тренировка не найдена.</div>';

  activeId = id;
  const exercises = await all('exercises');
  const sets = (await all('sets'))
    .filter(set => set.workoutId === id)
    .sort((a, b) => (a.exerciseId || '').localeCompare(b.exerciseId || '') || (a.order || 0) - (b.order || 0));

  const selected = exercises.filter(exercise => workout.exerciseIds.includes(exercise.id));
  const completedCount = sets.filter(set => set.completed).length;
  const totalCount = sets.length;

  return `
    <div class="eyebrow">РЕЖИМ ТРЕНИРОВКИ</div>
    <h1>${esc(workout.name)}</h1>
    <p class="muted">Отмечайте подходы по мере выполнения. Изменения сохраняются автоматически.</p>
    <div class="card">
      <div class="row"><b>Упражнения</b><button class="btn secondary" id="addExercise">＋ Добавить</button></div>
      <p class="muted" id="setSummary">Выполнено подходов: ${completedCount} из ${totalCount}</p>
      ${selected.length ? selected.map(exercise => {
        const exerciseSets = sets.filter(set => set.exerciseId === exercise.id);
        return `
          <div class="card">
            <h3>${esc(exercise.name)}</h3>
            <div class="muted" style="font-size:11px">${esc(exercise.muscleGroup)} · ${esc(exercise.equipment)}</div>
            <div class="set-row muted"><span>Подход</span><span>Повторения</span><span>Вес, кг</span><span>Готово</span></div>
            ${exerciseSets.map((set, index) => `
              <div class="set-row">
                <span>${index + 1}</span>
                <input class="field set-edit" data-id="${set.id}" data-key="reps" type="number" min="0" inputmode="numeric" value="${Number(set.reps) || 0}">
                <input class="field set-edit" data-id="${set.id}" data-key="weight" type="number" min="0" step="0.5" inputmode="decimal" value="${Number(set.weight) || 0}">
                <button class="check set-done" data-id="${set.id}" aria-label="Отметить подход выполненным">${set.completed ? '✓' : '○'}</button>
              </div>
            `).join('')}
            <button class="btn secondary" data-add-set="${exercise.id}">＋ Подход</button>
          </div>`;
      }).join('') : '<div class="empty">Добавьте упражнения в тренировку.</div>'}
    </div>
    <div class="card">
      <h3>Отдых между подходами</h3>
      <div class="row">
        <strong id="timerText" style="font-size:28px">${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}</strong>
        <div><button class="btn secondary" id="timerStart">Старт</button> <button class="btn secondary" id="timerReset">Сброс</button></div>
      </div>
    </div>
    <button class="btn full" id="finishWorkout">Завершить тренировку</button>
  `;
}

export async function bindWorkout() {
  const workout = await get('workouts', activeId);
  if (!workout || workout.status !== 'active') return;

  $('#addExercise')?.addEventListener('click', async () => {
    const allExercises = await all('exercises');
    modal(`<h2>Добавить упражнение</h2><input class="field" id="pickSearch" placeholder="Поиск упражнения"><div id="pickList"></div>`);
    const draw = () => {
      const search = $('#pickSearch');
      const list = $('#pickList');
      if (!search || !list) return;
      list.innerHTML = allExercises
        .filter(ex => !workout.exerciseIds.includes(ex.id) && ex.name.toLowerCase().includes(search.value.toLowerCase()))
        .slice(0, 35)
        .map(ex => `<button class="choice" data-pick="${esc(ex.id)}">${esc(ex.name)} <span class="muted">· ${esc(ex.muscleGroup)}</span></button>`)
        .join('');
    };
    draw();
    $('#pickSearch')?.addEventListener('input', draw);
    $('#pickList')?.addEventListener('click', async event => {
      const button = event.target.closest('[data-pick]');
      if (!button) return;
      const exerciseId = button.dataset.pick;
      if (workout.exerciseIds.includes(exerciseId)) return;
      workout.exerciseIds.push(exerciseId);
      await put('workouts', workout);
      await addSet(workout.id, exerciseId);
      closeModal();
      await refreshWorkout();
      toast('Упражнение добавлено');
    });
  });

  document.querySelectorAll('[data-add-set]').forEach(button => {
    button.addEventListener('click', async () => {
      const exerciseId = button.dataset.addSet;
      await addSet(activeId, exerciseId);
      await refreshWorkout();
      toast('Подход добавлен');
    });
  });

  document.querySelectorAll('.set-edit').forEach(input => {
    const save = () => queueSave(async () => {
      const set = await get('sets', input.dataset.id);
      if (!set) return;
      set[input.dataset.key] = Math.max(0, Number(input.value) || 0);
      await put('sets', set);
    });
    input.addEventListener('change', save);
    input.addEventListener('blur', save);
  });

  document.querySelectorAll('.set-done').forEach(button => {
    button.addEventListener('click', async () => {
      const set = await get('sets', button.dataset.id);
      if (!set) return;
      set.completed = !set.completed;
      await put('sets', set);
      await refreshWorkout();
      toast(set.completed ? 'Подход отмечен' : 'Отметка снята');
    });
  });

  $('#timerStart')?.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      $('#timerStart').textContent = 'Старт';
      return;
    }
    timer = setInterval(() => {
      seconds = Math.max(0, seconds - 1);
      const text = $('#timerText');
      if (text) text.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      if (!seconds) {
        clearInterval(timer);
        timer = null;
        if ($('#timerStart')) $('#timerStart').textContent = 'Старт';
        toast('Время отдыха завершено');
      }
    }, 1000);
    $('#timerStart').textContent = 'Пауза';
  });

  $('#timerReset')?.addEventListener('click', () => {
    seconds = 60;
    if ($('#timerText')) $('#timerText').textContent = '01:00';
    if (timer) clearInterval(timer);
    timer = null;
    if ($('#timerStart')) $('#timerStart').textContent = 'Старт';
  });

  $('#finishWorkout')?.addEventListener('click', async () => {
    await saveQueue;
    const latest = await get('workouts', activeId);
    if (!latest) return;
    latest.status = 'completed';
    latest.finishedAt = Date.now();
    await put('workouts', latest);
    if (timer) clearInterval(timer);
    timer = null;
    toast('Тренировка сохранена');
    location.hash = 'progress';
  });
}

async function addSet(workoutId, exerciseId) {
  const existing = (await all('sets')).filter(set => set.workoutId === workoutId && set.exerciseId === exerciseId);
  const id = `set_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  await put('sets', {
    id,
    workoutId,
    exerciseId,
    reps: 10,
    weight: 0,
    completed: false,
    order: existing.reduce((max, set) => Math.max(max, Number(set.order) || 0), 0) + 1,
    createdAt: Date.now()
  });
}
