import * as z from "zod/mini";

// The site's CSP has no 'unsafe-eval': zod would probe for it and report a violation before falling back.
if (typeof document !== "undefined") z.config({ jitless: true });
