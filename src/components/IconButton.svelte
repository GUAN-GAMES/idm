<script>
  import Icon from './Icon.svelte';

  let {
    id = '',
    active = false,
    css = 'text-md',
    text = undefined,
    onclick,
    onchange
  } = $props();

  let btncss = $derived(active ? 'bg-zinc-700 hover:bg-zinc-600 drop-shadow-md text-zinc-400' : 'hover:bg-zinc-600 text-zinc-500');
</script>

<button class="flex items-center justify-between rounded-md p-0.5 leading-none {btncss}" {onclick} {onchange}>
  <Icon {css} {id} />
  {#if text}<span class="{css} mx-1">{text}</span>{/if}
</button>
