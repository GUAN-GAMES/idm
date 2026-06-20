<script>
  let { active = $bindable(), tabs = [], children } = $props();
</script>

<div class="flex bg-zinc-900">
  {#each tabs as tab}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      onclick={() => (active = tab)}
      class="cursor-pointer px-2 py-1 text-sm border-zinc-700 border-r
      {active === tab ? 'text-zinc-300 bg-zinc-800' : 'text-zinc-600 border-b'}
        ">
      {tab}
    </div>
  {/each}
  <div class="flex-grow border-b pl-2 border-zinc-700">
    {@render children?.()}
  </div>
</div>
