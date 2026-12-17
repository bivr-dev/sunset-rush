// Only the 1996 vehicles are attached to the legacy world. Emitters and
// riders always stay on the shared stage. A standalone scene owns both.
const parents=new WeakMap()
export const bindRetro=(shared,legacy)=>parents.set(shared,legacy)
export const retroSpecial=shared=>parents.get(shared)??shared

// The rider and both craft models use precisely the same suspension or wave motion.
export const marineMatrices=new WeakMap()
