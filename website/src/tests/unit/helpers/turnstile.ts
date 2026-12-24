import { defineComponent } from "vue";

// Hands out a token right away, like Turnstile does once the check passed.
export const TurnStileStub = defineComponent({
  emits: ["token", "error"],
  methods: { reset() {} },
  mounted() {
    this.$emit("token", "test-token");
  },
  template: "<div />",
});

// No token until the test emits one from the widget.
export const LateTurnStileStub = defineComponent({
  emits: ["token", "error"],
  methods: { reset() {} },
  template: "<div />",
});
