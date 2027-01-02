import { getGod } from '../engine/adminConfig'

// optional portrait of each god, named by id (jagannath.webp, shiva.jpg ...) in src/assets/deities/
const portraits = import.meta.glob('../assets/deities/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' })

/** The built-in portrait file of a god, if there is one. */
export const builtInPortrait = (id) => Object.entries(portraits).find(([k]) => k.split('/').pop().replace(/\.\w+$/, '') === id)?.[1]

/** The portrait to show: the one the admin uploaded, else the built-in one. */
export const portraitOf = (id) => getGod(id).portrait || builtInPortrait(id)
