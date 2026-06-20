<script>
  import InputWrap from './InputWrap.svelte';

  let {
    label,
    value = $bindable(),
    min = 0,
    max = Infinity,
    onchange
  } = $props();
</script>

<InputWrap {label}>
  <input
    id="wrapped"
    bind:value
    onchange={onchange}
    {min}
    {max}
    type="number"
    class="drop-shadow-md text-xs font-mono bg-zinc-900 text-zinc-400 border block w-full border-zinc-600 rounded-md px-2 py-1 focus:outline-none focus:border-zinc-300" />
</InputWrap>
