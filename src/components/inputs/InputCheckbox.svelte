<script>
  let {
    label = undefined,
    value = $bindable(),
    onchange
  } = $props();
</script>

<div class="flex items-center justify-between w-full">
  <label for="export" class="text-xs text-zinc-400 break-all">{label}</label>
  <input id="export" type="checkbox" bind:checked={value} onchange={onchange} />
</div>
