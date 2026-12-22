import { computed, ref, useId, useTemplateRef, type Ref } from "vue";

type Tab<K extends string> = { key: K; label: string; show: boolean };

/**
 * ARIA APG tabs, selection follows focus. `options` are all tabs, one with `show: false` drops. The tab buttons carry
 * `ref="tabEls"`, the id `${uid}-${key}` and `onKey($event, index)`.
 */
export const useTabs = <K extends string>(initial: K, options: () => Tab<K>[]) => {
  const uid = useId();
  const active = ref(initial) as Ref<K>;
  const tabEls = useTemplateRef<HTMLButtonElement[]>("tabEls");
  const tabs = computed(() => options().filter((t) => t.show));
  // A dropped tab can never stay selected.
  const current = computed(() =>
    tabs.value.some((t) => t.key === active.value) ? active.value : tabs.value[0]?.key,
  );

  const onKey = (e: KeyboardEvent, i: number) => {
    const last = tabs.value.length - 1;
    const next = {
      ArrowLeft: i ? i - 1 : last,
      ArrowRight: i < last ? i + 1 : 0,
      End: last,
      Home: 0,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    active.value = tabs.value[next]!.key;
    tabEls.value?.[next]?.focus();
  };

  return { active, current, onKey, tabs, uid };
};
