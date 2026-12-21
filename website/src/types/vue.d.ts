import type { vTooltip } from "@/directives/tooltip";

declare module "vue" {
  interface GlobalDirectives {
    vTooltip: typeof vTooltip;
  }

  interface HTMLAttributes {
    autofocus?: boolean | "true" | "false";
    popover?: "" | "auto" | "hint" | "manual";
  }

  interface ButtonHTMLAttributes {
    popovertarget?: string;
    popovertargetaction?: "hide" | "show" | "toggle";
  }
}
