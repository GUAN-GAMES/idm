<script>
  let { label = undefined, children } = $props();
</script>

<div class="relative block">
  {#if label !== undefined}
    <label class="block mb-1 text-xs font-medium text-zinc-400" for="wrapped">{label}</label>
  {/if}
  {@render children?.()}
</div>

<style></style>
