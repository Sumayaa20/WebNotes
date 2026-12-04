<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

// Backend address (uses the live URL when deployed, otherwise localhost)
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const notes = ref([]);
const form = ref({ title: "", content: "" });
const editingId = ref(null);
const loading = ref(false);
const error = ref("");
const search = ref("");
const viewingNote = ref(null);

//maximum number of notes
// displayed before showing the "View all" option
const NOTE_LIMIT = 4;
const showAll = ref(false);

const isEditing = computed(() => editingId.value !== null);
const isSearching = computed(() => search.value.trim().length > 0);

// Search for notes
const filteredNotes = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return notes.value;
  return notes.value.filter(
    (note) =>
      note.title.toLowerCase().includes(term) ||
      note.content.toLowerCase().includes(term),
  );
});

// Only offer "View all" when there are more notes than the limit (and not while searching)
const hasMore = computed(
  () => !isSearching.value && filteredNotes.value.length > NOTE_LIMIT,
);

// The notes actually shown on the page
const visibleNotes = computed(() => {
  if (showAll.value || isSearching.value) return filteredNotes.value;
  return filteredNotes.value.slice(0, NOTE_LIMIT);
});

function toggleShowAll() {
  showAll.value = !showAll.value;
}

// One helper for all API calls (async/await + error handling)
async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

// READ all notes
async function loadNotes() {
  loading.value = true;
  error.value = "";
  try {
    notes.value = await request("/api/notes");
  } catch {
    error.value = "Could not load notes. Is the backend running?";
  } finally {
    loading.value = false;
  }
}

// CREATE or UPDATE
async function saveNote() {
  error.value = "";
  const { title, content } = form.value;
  if (!title.trim()) {
    error.value = "Please enter a title.";
    return;
  }
  try {
    if (isEditing.value) {
      await request(`/api/notes/${editingId.value}`, {
        method: "PUT",
        body: JSON.stringify({ title, content }),
      });
    } else {
      await request("/api/notes", {
        method: "POST",
        body: JSON.stringify({ title, content }),
      });
    }
    resetForm();
    await loadNotes();
  } catch (err) {
    error.value = err.message;
  }
}

function startEdit(note) {
  closeNote();
  editingId.value = note.id;
  form.value = { title: note.title, content: note.content };
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  editingId.value = null;
  form.value = { title: "", content: "" };
}

// delete with warning and confirmation
async function deleteNote(note) {
  if (!confirm(`Delete "${note.title}"? This can't be undone.`)) return;
  try {
    await request(`/api/notes/${note.id}`, { method: "DELETE" });
    if (editingId.value === note.id) resetForm();
    closeNote();
    await loadNotes();
  } catch (err) {
    error.value = err.message;
  }
}

function openNote(note) {
  viewingNote.value = note;
}

function closeNote() {
  viewingNote.value = null;
}

function handleKeydown(event) {
  if (event.key === "Escape") closeNote();
}

// convert UTC to local time
function formatDate(value) {
  if (!value) return "";
  return new Date(value.replace(" ", "T") + "Z").toLocaleString();
}

// Short date for cards
function formatShortDate(value) {
  if (!value) return "";
  return new Date(value.replace(" ", "T") + "Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

onMounted(() => {
  loadNotes();
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div class="min-h-screen bg-page text-ink">
    <!-- Top bar -->
    <header
      class="sticky top-0 z-10 border-b border-line bg-white/80 backdrop-blur"
    >
      <div class="flex items-center justify-between px-6 py-4">
        <h1 class="text-xl font-bold">WebNotes</h1>
        <span class="text-sm text-slate-500">
          {{ notes.length }} {{ notes.length === 1 ? "note" : "notes" }}
        </span>
      </div>
    </header>

    <main class="mx-auto max-w-4xl px-4 py-10">
      <!--  create or edit -->
      <form
        @submit.prevent="saveNote"
        class="mb-10 rounded-xl p-6 shadow-sm transition"
        :class="
          isEditing
            ? 'bg-primary/5 ring-2 ring-primary'
            : 'bg-card ring-1 ring-line'
        "
      >
        <div class="mb-4 flex items-center justify-between gap-3">
          <h2 class="text-lg font-semibold">
            {{ isEditing ? "Edit note" : "New note" }}
          </h2>
          <span
            v-if="isEditing"
            class="rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white"
          >
            Editing
          </span>
        </div>

        <input
          v-model="form.title"
          type="text"
          maxlength="200"
          placeholder="Title"
          class="mb-3 w-full rounded-lg border border-line bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <textarea
          v-model="form.content"
          rows="4"
          maxlength="10000"
          placeholder="Write your note..."
          class="mb-4 w-full rounded-lg border border-line bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        ></textarea>

        <p
          v-if="error"
          class="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {{ error }}
        </p>

        <div class="flex gap-2">
          <button
            type="submit"
            class="rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary-dark"
          >
            {{ isEditing ? "Save changes" : "Add note" }}
          </button>
          <button
            v-if="isEditing"
            type="button"
            @click="resetForm"
            class="rounded-lg border border-line bg-white px-4 py-2 font-medium transition hover:bg-slate-100"
          >
            Cancel
          </button>
        </div>
      </form>

      <!-- Notes heading/search/ View all  -->
      <div
        class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h2 class="text-2xl font-semibold">Your Notes</h2>
        </div>

        <div class="flex flex-col items-end gap-2 sm:w-64">
          <input
            v-model="search"
            type="search"
            placeholder="Search notes..."
            class="w-full rounded-lg border border-line bg-card px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            v-if="hasMore || showAll"
            type="button"
            @click="toggleShowAll"
            class="text-sm font-medium text-slate-500 transition hover:text-primary-dark"
          >
            {{
              showAll ? "Show less ↑" : `View all (${filteredNotes.length}) →`
            }}
          </button>
        </div>
      </div>

      <!-- Notes list -->
      <p v-if="loading" class="text-slate-500">Loading notes...</p>

      <p
        v-else-if="notes.length === 0"
        class="rounded-xl border-2 border-dashed border-line p-10 text-center text-slate-500"
      >
        No notes yet. Add your first one above!
      </p>

      <p
        v-else-if="filteredNotes.length === 0"
        class="rounded-xl border-2 border-dashed border-line p-10 text-center text-slate-500"
      >
        No notes match "{{ search }}".
      </p>

      <div v-else class="grid gap-4 sm:grid-cols-2">
        <article
          v-for="note in visibleNotes"
          :key="note.id"
          @click="openNote(note)"
          class="group flex cursor-pointer flex-col rounded-xl bg-card p-5 shadow-sm ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-md"
          :class="{ 'ring-2 ring-primary': note.id === editingId }"
        >
          <div class="mb-2 flex items-start justify-between gap-3">
            <h3 class="min-w-0 wrap-break-word text-lg font-semibold">
              {{ note.title }}
            </h3>
            <span
              class="shrink-0 text-sm text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-dark"
              aria-hidden="true"
            >
              ↗
            </span>
          </div>

          <p
            class="mb-2 flex-1 line-clamp-3 whitespace-pre-wrap wrap-break-word text-slate-600"
          >
            {{ note.content }}
          </p>
          <p class="text-sm text-slate-400">
            Updated {{ formatShortDate(note.updatedAt) }}
          </p>

          <!-- Note actions -->
          <div class="mt-4 flex gap-2 border-t border-line pt-4">
            <button
              @click.stop="startEdit(note)"
              class="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium transition hover:bg-slate-200"
            >
              Edit
            </button>
            <button
              @click.stop="deleteNote(note)"
              class="rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 transition hover:bg-red-100"
            >
              Delete
            </button>
          </div>
        </article>
      </div>
    </main>

    <!-- Read note pop-up -->
    <Transition name="modal">
      <div
        v-if="viewingNote"
        class="fixed inset-0 z-20 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        @click.self="closeNote"
      >
        <div
          class="modal-box flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-card shadow-2xl"
        >
          <!-- modal Header -->
          <div
            class="flex items-start justify-between gap-4 border-b border-line p-6"
          >
            <div class="min-w-0">
              <h3 class="wrap-break-word text-2xl font-semibold">
                {{ viewingNote.title }}
              </h3>
              <p class="mt-1 text-xs text-slate-400">
                Created {{ formatDate(viewingNote.createdAt) }} · Updated
                {{ formatDate(viewingNote.updatedAt) }}
              </p>
            </div>
            <button
              @click="closeNote"
              aria-label="Close"
              class="shrink-0 rounded-lg p-2 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-ink"
            >
              ✕
            </button>
          </div>

          <!-- Scrollable content -->
          <div class="overflow-y-auto p-6">
            <p
              class="whitespace-pre-wrap wrap-break-word leading-relaxed text-slate-700"
            >
              {{ viewingNote.content || "No content." }}
            </p>
          </div>

          <!-- Footer -->
          <div class="flex justify-end border-t border-line p-4">
            <button
              @click="startEdit(viewingNote)"
              class="rounded-lg bg-primary px-4 py-2 font-medium text-white transition hover:bg-primary-dark"
            >
              Edit note
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* fade transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/*  scale transition */
.modal-enter-active .modal-box,
.modal-leave-active .modal-box {
  transition: transform 0.2s ease;
}
.modal-enter-from .modal-box,
.modal-leave-to .modal-box {
  transform: scale(0.95);
}
</style>
