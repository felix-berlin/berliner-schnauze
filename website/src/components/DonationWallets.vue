<template>
  <div class="c-donation-wallets" :data-state="isMounted ? 'ready' : undefined">
    <ul class="list u-list-reset">
      <li v-for="(wallet, index) in wallets" :key="wallet.address">
        <div class="name">
          <strong>{{ wallet.chains[0] }}</strong>
          <template v-if="wallet.chains.length > 1">
            <button
              type="button"
              class="more"
              :aria-expanded="openChains === index"
              :aria-controls="`${id}-chains-${index}`"
              @click="openChains = openChains === index ? undefined : index"
            >
              auch für {{ moreLabel(wallet) }}
              <ChevronIcon width="14" height="14" aria-hidden="true" />
            </button>
            <ul
              :data-open="openChains === index ? '' : undefined"
              :id="`${id}-chains-${index}`"
              class="chains u-list-reset"
            >
              <li v-for="chain in wallet.chains.slice(1)" :key="chain">{{ chain }}</li>
            </ul>
          </template>
        </div>

        <div class="address">
          <!-- Inline, no whitespace: a selection by hand copies the bare address. <wbr> lets it wrap. -->
          <code aria-hidden="true"
            ><template v-for="(group, part) in addressGroups(wallet.address)" :key="part"
              ><span>{{ group }}</span><wbr /></template
          ></code>
          <span class="full u-sr-only">{{ wallet.address }}</span>
        </div>

        <!-- The wrappers are this component's parts: a nested c-button is outside its style scope. -->
        <div class="actions">
          <span class="qr-button">
            <button
              type="button"
              class="c-button"
              data-variant="outline center-icon"
              :aria-expanded="openQr === index"
              :aria-controls="`${id}-qr-${index}`"
              :aria-label="`QR-Code für ${wallet.chains[0]}`"
              @click="toggleQr(index, wallet)"
            >
              <QrIcon class="icon" width="16" height="16" aria-hidden="true" />
              QR-Code
            </button>
          </span>
          <span
            v-if="!isMounted || clipBoardIsSupported"
            class="copy"
            :data-state="copied === index ? 'copied' : undefined"
          >
            <button
              type="button"
              class="c-button"
              data-variant="outline center-icon"
              :aria-label="`Adresse für ${wallet.chains.join(', ')} kopieren`"
              @click="copyAddress(index, wallet)"
            >
              <CheckIcon
                v-if="copied === index"
                class="icon"
                width="16"
                height="16"
                aria-hidden="true"
              />
              <CopyIcon v-else class="icon" width="16" height="16" aria-hidden="true" />
              {{ copied === index ? "Kopiert" : "Kopieren" }}
            </button>
          </span>
        </div>

        <div :id="`${id}-qr-${index}`" class="qr" :hidden="openQr !== index">
          <template v-if="openQr === index">
            <p v-if="qrSvg === null" class="qr-error">
              Der QR-Code lässt sich gerade nicht anzeigen. Nimm bitte „Kopieren“.
            </p>
            <template v-else-if="qrSvg">
              <div
                class="code"
                role="img"
                :aria-label="`QR-Code mit der ${wallet.chains[0]}-Adresse`"
                v-html="qrSvg"
              />
              <p>
                <strong>Mit der Wallet-App scannen</strong>
                <span>{{ networkLabel(wallet) }}</span>
              </p>
            </template>
          </template>
        </div>
      </li>
    </ul>
    <p class="u-sr-only" role="status">{{ announcement }}</p>
  </div>
</template>

<script setup lang="ts">
import type { FundingWallet } from "@services/payload/site.ts";

import { addressGroups } from "@lib/support.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { useClipboard, useMounted, useTimeoutFn } from "@vueuse/core";
import { computed, defineAsyncComponent, ref, useId } from "vue";

const CopyIcon = defineAsyncComponent(() => import("virtual:icons/lucide/copy"));
const CheckIcon = defineAsyncComponent(() => import("virtual:icons/lucide/check"));
const QrIcon = defineAsyncComponent(() => import("virtual:icons/lucide/qr-code"));
const ChevronIcon = defineAsyncComponent(() => import("virtual:icons/lucide/chevron-down"));

const { wallets } = defineProps<{ wallets: FundingWallet[] }>();

const id = useId();
const { isSupported: clipBoardIsSupported } = useClipboard();
// The buttons need JavaScript: SSR keeps their place, the mounted island shows them.
const isMounted = useMounted();
const copied = ref<number>();
const announcement = computed(() =>
  copied.value === undefined ? "" : `${wallets[copied.value]?.chains[0]}-Adresse kopiert`,
);
const openChains = ref<number>();
const openQr = ref<number>();
// undefined while loading, null when it could not be built.
const qrSvg = ref<string | null>();

const { start: resetLater } = useTimeoutFn(
  () => {
    copied.value = undefined;
  },
  2000,
  { immediate: false },
);

const moreLabel = (wallet: FundingWallet): string => {
  const count = wallet.chains.length - 1;
  return count === 1 ? "1 weiteres Netz" : `${count} weitere Netze`;
};

const networkLabel = (wallet: FundingWallet): string => {
  const count = wallet.chains.length - 1;
  if (count === 0) return `Netz: ${wallet.chains[0]}`;
  const rest = count === 1 ? "das eine weitere Netz" : `eins der ${count} weiteren Netze`;
  return `Netz: ${wallet.chains[0]} oder ${rest}`;
};

const copyAddress = async (index: number, wallet: FundingWallet): Promise<void> => {
  try {
    // Not VueUse's copy(): it swallows a refused write and reports success.
    await navigator.clipboard.writeText(wallet.address);
  } catch {
    createToastNotify({
      status: "error",
      text: "Markier die Adresse und kopier sie von Hand.",
      title: "Kopieren ging nich",
    });
    return;
  }
  copied.value = index;
  resetLater();
  trackEvent("Donation", "copy-address", wallet.chains[0] ?? "unknown");
};

/** One code at a time, so the camera cannot catch the wrong one. The content is the bare address. */
const toggleQr = async (index: number, wallet: FundingWallet): Promise<void> => {
  if (openQr.value === index) {
    openQr.value = undefined;
    return;
  }
  openQr.value = index;
  qrSvg.value = undefined;
  try {
    const { renderSVG } = await import("uqr");
    // A later click may have opened another one meanwhile.
    if (openQr.value !== index) return;
    // Black on white with the 4-module quiet zone, in dark mode too.
    qrSvg.value = renderSVG(wallet.address, {
      blackColor: "#000",
      border: 4,
      ecc: "M",
      whiteColor: "#fff",
    });
    trackEvent("Donation", "show-qr", wallet.chains[0] ?? "unknown");
  } catch (error) {
    console.error("[support] QR code failed", error);
    if (openQr.value === index) qrSvg.value = null;
  }
};
</script>

<style lang="scss">
@use "@styles/components/donation-wallets";
</style>
