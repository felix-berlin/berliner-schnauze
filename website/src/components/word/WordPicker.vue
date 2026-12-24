<template>
  <!-- No `c-` class: styled by the scope of the contribute form. -->
  <div class="combo">
    <input
      :id="id"
      v-model="model"
      class="c-input"
      type="text"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      :aria-activedescendant="active >= 0 ? `${id}-opt-${active}` : undefined"
      :aria-controls="`${id}-listbox`"
      :aria-describedby="describedby"
      :aria-expanded="listOpen"
      :aria-invalid="invalid || undefined"
      @blur="listOpen = false"
      @keydown="onKey"
    />
    <ul v-show="listOpen" :id="`${id}-listbox`" class="listbox" role="listbox" :aria-label="label">
      <li
        v-for="(s, i) in suggestions"
        :id="`${id}-opt-${i}`"
        :key="s.slug"
        class="option"
        role="option"
        :aria-selected="i === active"
        @mousedown.prevent
        @click="pick(s.label)"
      >
        <span class="word">
          <b>{{ matchOf(s.label) }}</b>{{ s.label.slice(matchOf(s.label).length) }}
        </span>
        <small class="meaning">{{ s.meaning }}</small>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { suggestWords, type WordSuggestion } from "@lib/wordSuggest.ts";
import { ref, watch } from "vue";

/** Text field with word suggestions ("Wort verknüpfen"); a word that is not in the list stays allowed. */
const props = defineProps<{
  describedby?: string | undefined;
  id: string;
  invalid?: boolean;
  label: string;
  /** Slug of the word the form is about: never suggested. */
  word: string;
}>();
const model = defineModel<string>({ required: true });

const suggestions = ref<WordSuggestion[]>([]);
const active = ref(-1);
const listOpen = ref(false);
let picked = "";
let asked = 0;
watch(model, async (term) => {
  const query = term.trim();
  if (query.length < 2 || query === picked) {
    suggestions.value = [];
    listOpen.value = false;
    return;
  }
  const mine = ++asked;
  // No index (offline, failed load) only means no suggestions: free text stays allowed.
  const found = await suggestWords(query, props.word).catch(() => []);
  if (mine !== asked) return;
  suggestions.value = found;
  active.value = -1;
  listOpen.value = found.length > 0;
});
const pick = (label: string): void => {
  picked = label;
  model.value = label;
  listOpen.value = false;
  active.value = -1;
};
const matchOf = (label: string): string => {
  const term = model.value.trim();
  return label.toLowerCase().startsWith(term.toLowerCase()) ? label.slice(0, term.length) : "";
};
const onKey = (e: KeyboardEvent): void => {
  if (e.isComposing) return;
  const count = suggestions.value.length;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!count) return;
    e.preventDefault();
    listOpen.value = true;
    const step = e.key === "ArrowDown" ? 1 : -1;
    active.value = (active.value + step + count) % count;
  } else if (e.key === "Enter" && listOpen.value && active.value >= 0) {
    e.preventDefault(); // takes the suggestion, does not submit
    pick(suggestions.value[active.value]!.label);
  } else if (e.key === "Escape" && listOpen.value) {
    e.stopPropagation();
    listOpen.value = false;
  }
};
</script>
