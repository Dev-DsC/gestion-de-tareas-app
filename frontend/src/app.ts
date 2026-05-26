const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const form = document.querySelector<HTMLFormElement>("#task-form")!;
const titleInput = document.querySelector<HTMLInputElement>("#titulo")!;
const descriptionInput =
  document.querySelector<HTMLTextAreaElement>("#descripcion")!;
const subjectInput = document.querySelector<HTMLInputElement>("#asignatura")!;
const dueDateInput =
  document.querySelector<HTMLInputElement>("#fecha_entrega")!;
const prioritySelect = document.querySelector<HTMLSelectElement>("#prioridad")!;
const statusSelect = document.querySelector<HTMLSelectElement>("#estado")!;
const hiddenIdInput = document.querySelector<HTMLInputElement>("#tarea_id")!;
const submitButton =
  document.querySelector<HTMLButtonElement>("#submit-button")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear-button")!;
const tasksContainer =
  document.querySelector<HTMLDivElement>("#tasks-container")!;
const summaryContainer =
  document.querySelector<HTMLDivElement>("#summary-container")!;
const filterEstado =
  document.querySelector<HTMLSelectElement>("#filter-estado")!;
const filterPrioridad =
  document.querySelector<HTMLSelectElement>("#filter-prioridad")!;
const filterAsignatura =
  document.querySelector<HTMLInputElement>("#filter-asignatura")!;
const messageBox = document.querySelector<HTMLDivElement>("#message-box")!;

interface Tarea {
  id: string;
  titulo: string;
  descripcion: string;
  asignatura: string;
  fecha_entrega: string;
  prioridad: string;
  estado: string;
}

async function fetchTareas(): Promise<Tarea[]> {
  const params = new URLSearchParams();
  if (filterEstado.value) params.set("estado", filterEstado.value);
  if (filterPrioridad.value) params.set("prioridad", filterPrioridad.value);
  if (filterAsignatura.value.trim())
    params.set("asignatura", filterAsignatura.value.trim());

  const response = await fetch(`${API_BASE}/api/tareas?${params.toString()}`);
  return response.ok ? response.json() : [];
}

async function fetchResumen(): Promise<Record<string, number>> {
  const response = await fetch(`${API_BASE}/api/tareas/resumen`);
  return response.ok
    ? response.json()
    : {
        total_tareas: 0,
        tareas_pendientes: 0,
        tareas_finalizadas: 0,
        tareas_prioridad_alta: 0,
      };
}

function showMessage(text: string, type: "success" | "error" = "success") {
  messageBox.textContent = text;
  messageBox.className =
    type === "success"
      ? "rounded-lg bg-emerald-500/10 border border-emerald-400 text-emerald-100 p-4"
      : "rounded-lg bg-rose-500/10 border border-rose-400 text-rose-100 p-4";
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "";
}

function validateForm(): boolean {
  const requiredFields = [
    titleInput,
    descriptionInput,
    subjectInput,
    dueDateInput,
    prioritySelect,
    statusSelect,
  ];
  const invalid = requiredFields.some((field) => !field.value.trim());
  if (invalid) {
    showMessage("Por favor complete todos los campos obligatorios.", "error");
    return false;
  }
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dueDateInput.value)) {
    showMessage(
      "La fecha de entrega debe tener el formato YYYY-MM-DD.",
      "error",
    );
    return false;
  }
  return true;
}

function resetForm() {
  form.reset();
  hiddenIdInput.value = "";
  submitButton.textContent = "Crear tarea";
  clearMessage();
}

function getFormPayload(): Omit<Tarea, "id"> {
  return {
    titulo: titleInput.value.trim(),
    descripcion: descriptionInput.value.trim(),
    asignatura: subjectInput.value.trim(),
    fecha_entrega: dueDateInput.value,
    prioridad: prioritySelect.value,
    estado: statusSelect.value,
  };
}

async function renderResumen() {
  const resumen = await fetchResumen();
  summaryContainer.innerHTML = `
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-2xl bg-slate-900/80 p-5 shadow-lg ring-1 ring-slate-700">
        <h3 class="text-sm font-semibold text-slate-300">Total de tareas</h3>
        <p class="mt-3 text-3xl font-bold text-white">${resumen.total_tareas}</p>
      </div>
      <div class="rounded-2xl bg-slate-900/80 p-5 shadow-lg ring-1 ring-slate-700">
        <h3 class="text-sm font-semibold text-slate-300">Pendientes</h3>
        <p class="mt-3 text-3xl font-bold text-white">${resumen.tareas_pendientes}</p>
      </div>
      <div class="rounded-2xl bg-slate-900/80 p-5 shadow-lg ring-1 ring-slate-700">
        <h3 class="text-sm font-semibold text-slate-300">Finalizadas</h3>
        <p class="mt-3 text-3xl font-bold text-white">${resumen.tareas_finalizadas}</p>
      </div>
      <div class="rounded-2xl bg-slate-900/80 p-5 shadow-lg ring-1 ring-slate-700">
        <h3 class="text-sm font-semibold text-slate-300">Alta prioridad</h3>
        <p class="mt-3 text-3xl font-bold text-white">${resumen.tareas_prioridad_alta}</p>
      </div>
    </div>
  `;
}

function renderTareas(tareas: Tarea[]) {
  if (!tareas.length) {
    tasksContainer.innerHTML = `<div class="rounded-2xl bg-slate-900/80 p-8 text-center text-slate-300">No hay tareas que mostrar.</div>`;
    return;
  }

  tasksContainer.innerHTML = `
    <div class="overflow-hidden rounded-3xl border border-slate-700 bg-slate-950/80 shadow-xl">
      <table class="min-w-full divide-y divide-slate-700 text-left text-sm text-slate-200">
        <thead class="bg-slate-900/90">
          <tr>
            <th class="px-4 py-3">Título</th>
            <th class="px-4 py-3">Asignatura</th>
            <th class="px-4 py-3">Vence</th>
            <th class="px-4 py-3">Prioridad</th>
            <th class="px-4 py-3">Estado</th>
            <th class="px-4 py-3">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-700 bg-slate-950">
          ${tareas
            .map(
              (tarea) => `
                <tr class="hover:bg-slate-900/70">
                  <td class="px-4 py-3 font-semibold text-white">${tarea.titulo}</td>
                  <td class="px-4 py-3">${tarea.asignatura}</td>
                  <td class="px-4 py-3">${tarea.fecha_entrega}</td>
                  <td class="px-4 py-3 capitalize text-slate-100">${tarea.prioridad}</td>
                  <td class="px-4 py-3 capitalize text-slate-100">${tarea.estado}</td>
                  <td class="px-4 py-3 space-x-2">
                    <button data-action="edit" data-id="${tarea.id}" class="rounded-full bg-amber-500/10 px-3 py-1 text-amber-200 transition hover:bg-amber-500/20">Editar</button>
                    <button data-action="delete" data-id="${tarea.id}" class="rounded-full bg-rose-500/10 px-3 py-1 text-rose-200 transition hover:bg-rose-500/20">Eliminar</button>
                  </td>
                </tr>
              `,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

async function cargarTareas() {
  const tareas = await fetchTareas();
  renderTareas(tareas);
  await renderResumen();
}

async function guardarTarea(event: Event) {
  event.preventDefault();
  if (!validateForm()) return;

  const payload = getFormPayload();
  const isEdit = Boolean(hiddenIdInput.value);
  const url = isEdit
    ? `${API_BASE}/api/tareas/${hiddenIdInput.value}`
    : `${API_BASE}/api/tareas`;
  const method = isEdit ? "PUT" : "POST";

  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json();
    showMessage(body.error || "Error al guardar la tarea.", "error");
    return;
  }

  const action = isEdit ? "actualizada" : "creada";
  showMessage(`Tarea ${action} correctamente.`);
  resetForm();
  await cargarTareas();
}

function editarTarea(tarea: Tarea) {
  hiddenIdInput.value = tarea.id;
  titleInput.value = tarea.titulo;
  descriptionInput.value = tarea.descripcion;
  subjectInput.value = tarea.asignatura;
  dueDateInput.value = tarea.fecha_entrega;
  prioritySelect.value = tarea.prioridad;
  statusSelect.value = tarea.estado;
  submitButton.textContent = "Actualizar tarea";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function eliminarTarea(id: string) {
  const response = await fetch(`${API_BASE}/api/tareas/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const body = await response.json();
    showMessage(body.error || "Error al eliminar la tarea.", "error");
    return;
  }
  showMessage("Tarea eliminada correctamente.");
  await cargarTareas();
}

async function handleTaskActions(event: MouseEvent) {
  const target = event.target as HTMLElement;
  const button = target.closest("button") as HTMLButtonElement | null;
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  if (!action || !id) return;

  if (action === "edit") {
    const tareas = await fetchTareas();
    const tarea = tareas.find((item) => item.id === id);
    if (tarea) editarTarea(tarea);
    return;
  }

  if (action === "delete") {
    eliminarTarea(id);
    return;
  }
}

form.addEventListener("submit", guardarTarea);
clearButton.addEventListener("click", (event) => {
  event.preventDefault();
  resetForm();
});
tasksContainer.addEventListener("click", handleTaskActions);
filterEstado.addEventListener("change", cargarTareas);
filterPrioridad.addEventListener("change", cargarTareas);
filterAsignatura.addEventListener("input", cargarTareas);

cargarTareas();
