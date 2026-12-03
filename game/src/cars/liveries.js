// liveries.js — what makes eight same-shaped cars read as eight
// different drivers: a stripe style and a stripe colour per driver,
// drawn by the car sprite. The player runs gold with a black centre
// stripe; everyone else gets their own combination.

const LIVERIES = [
  { style: 'centre', stripe: '#23202b' }, // YOU
  { style: 'centre', stripe: '#f7ead2' }, // VESK
  { style: 'twin', stripe: '#f7ead2' }, // ORIN
  { style: 'side', stripe: '#23202b' }, // TALO
  { style: 'twin', stripe: '#23202b' }, // MIRA
  { style: 'centre', stripe: '#ffd23f' }, // JUNIPER
  { style: 'side', stripe: '#d64541' }, // SOLA
  { style: 'twin', stripe: '#f7ead2' }, // BRAM
];

export function liveryFor(driverIndex) {
  return LIVERIES[driverIndex % LIVERIES.length];
}
