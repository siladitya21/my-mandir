// The weather seen through the open hall windows by day.
// It is simulated from the browser clock (nothing about the visitor is sent anywhere): every two hours the
// weather of the palace changes, the same for everybody. The admin panel can pin any one for testing.
export const WEATHER = [
  ['clear', 'Clear · নির্মল'],
  ['partly', 'Clouds · মেঘলা'],
  ['overcast', 'Overcast · ঘনমেঘ'],
  ['rain', 'Rain · বৃষ্টি'],
  ['monsoon', 'Monsoon · বর্ষা'],
  ['storm', 'Storm · ঝড়'],
  ['fog', 'Fog · কুয়াশা'],
  ['haze', 'Haze · ধুলো'],
]
const BAG = [
  ...Array(30).fill('clear'),
  ...Array(25).fill('partly'),
  ...Array(15).fill('overcast'),
  ...Array(15).fill('rain'),
  ...Array(10).fill('monsoon'),
  ...Array(5).fill('storm'),
  ...Array(4).fill('fog'),
  ...Array(4).fill('haze'),
]
export function weatherAt(ms = Date.now()) {
  const slot = Math.floor(ms / (2 * 3600 * 1000))
  let x = (slot * 2654435761) >>> 0
  x ^= x >>> 15
  x = Math.imul(x, 2246822519) >>> 0
  x ^= x >>> 13
  return BAG[x % BAG.length]
}
