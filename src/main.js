import './styles.css'
import { mount } from 'svelte'
import App from './App.svelte'
import { updateTitle } from './util/window'

updateTitle()

const app = mount(App, {
  target: document.getElementById('app')
})

export default app
