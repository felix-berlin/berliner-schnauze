<template>
  <!-- Renders nothing visible: the rows live in the dialog's listbox (QuickSearchList). -->
  <span hidden />
</template>

<script setup lang="ts">
import type { Availability } from "@lib/search/semantic";
import type { SearchState } from "@lib/search/state";
import type { SearchEntry } from "@lib/search/types";

import { useSemanticSearch } from "@composables/useSemanticSearch";

/**
 * Meaning search of the quick search dialog (SPEC §21.4): the same core as the search page block
 * (`useSemanticSearch`), without its own markup. Only mounted when Chrome has `LanguageModel`.
 */
const props = defineProps<{
  availability: Exclude<Availability, "unavailable">;
  state: SearchState;
  find: (s: SearchState) => Promise<SearchEntry[]>;
}>();

const { cancel, hits, mode, progress, run, start, warm } = useSemanticSearch(props);
defineExpose({ cancel, hits, mode, progress, run, start, warm });
</script>
