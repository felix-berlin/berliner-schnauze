<template>
  <ul class="buckets" role="list" :data-locked="isLocked || undefined">
    <li v-for="group in groups" :key="group.key">
      <!-- One accordion per row: the delete button sits beside it, never inside the <summary>. -->
      <BaseAccordion>
        <AccordionItem>
          <AccordionTrigger>
            <PwaCacheRow :group="group" :share="share(group)" />
          </AccordionTrigger>
          <AccordionContent>
            <PwaCacheFiles :entries="group.entries" :title="group.title" />
          </AccordionContent>
        </AccordionItem>
      </BaseAccordion>
      <!-- The wrapper is what this page may place: the link is a component of its own. -->
      <div class="action">
        <span v-if="group.key === 'app'" class="stays">Bleibt</span>
        <button
          v-else
          type="button"
          class="c-textlink"
          :data-clear="group.key"
          :aria-label="`${group.title} löschen`"
          :disabled="isLocked"
          @click="emit('clear', group)"
        >
          Löschen
        </button>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { CacheGroup } from "@lib/offlineData.ts";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  BaseAccordion,
} from "@components/accordion";
import PwaCacheFiles from "@components/PwaCacheFiles.vue";
import PwaCacheRow from "@components/PwaCacheRow.vue";

const { groups } = defineProps<{ groups: CacheGroup[]; isLocked: boolean }>();
const emit = defineEmits<{ clear: [group: CacheGroup] }>();

/** Bar length in percent of the largest row; null without a measurable size. */
const share = ({ sizeBytes }: CacheGroup): number | null => {
  if (sizeBytes === null) return null;
  const largest = Math.max(...groups.map((g) => g.sizeBytes ?? 0));
  return largest ? (sizeBytes / largest) * 100 : 0;
};
</script>
